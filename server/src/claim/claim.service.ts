import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateClaimInput } from './dto/create-claim.input.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Claim } from './entities/claim.entity.js';
import {
  DataSource,
  EntityManager,
  FindOptionsWhere,
  Not,
  Repository,
  ILike,
} from 'typeorm';
import { ClaimStatus } from './claim-status.enum.js';
import { User } from '../user/entities/user.entity.js';
import { UserRole } from '../user/user-role.enum.js';
import { UpdateClaimInput } from './dto/update-claim.input.js';
import { Expense } from './expense/expense.entity.js';
import { RejectClaimInput } from './dto/reject-claim.input.js';
import { ClaimEventService } from './event/claim-event-service.js';
import { ClaimEventAction } from './event/claim-event-action.enum.js';
import { ClaimListArgs } from './dto/claim-list.args.js';
import { ClaimPage } from './dto/claim-page.js';

export const CLAIMS_PAGE_SIZE = 20;

// % and _ are wildcards in ILIKE. Escape them so a search for "50%" finds "50%", not "50 anything".
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}

@Injectable()
export class ClaimService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
    private readonly claimEventService: ClaimEventService,
    private readonly dataSource: DataSource, // Groups transactions into one
  ) {}

  async create(input: CreateClaimInput, currentUser: User): Promise<Claim> {
    const claim = this.claimRepository.create({
      ownerId: currentUser.userId,
      title: input.title ?? null,
      status: ClaimStatus.DRAFT,
    });

    // Saving to database
    return this.saveWithHistory(claim, {
      actor: currentUser,
      action: ClaimEventAction.CREATED,
      statusBefore: null,
    });
  }

  // Rule 1: staff see only their own claims.
  // Managers also see other people's claims once they've been sent (anything but a draft).
  // Rule 37: one page of 20, newest first, with the title search and status filter done by the database.
  async findPageFor(
    currentUser: User,
    args: ClaimListArgs,
  ): Promise<ClaimPage> {
    const { page, search, status } = args;

    const statusFilter = status ? { status } : {};
    const titleFilter = search
      ? { title: ILike(`%${escapeLike(search)}%`) }
      : {};

    const own: FindOptionsWhere<Claim> = {
      ownerId: currentUser.userId,
      ...statusFilter,
      ...titleFilter,
    };

    // Staff, or a manager asking only for drafts: own claims only
    // (nobody may see someone else's draft)
    const onlyOwn =
      currentUser.role === UserRole.STAFF || status === ClaimStatus.DRAFT;

    // Manager: own claims OR other people's sent claims
    const othersSent: FindOptionsWhere<Claim> = {
      ownerId: Not(currentUser.userId),
      status: status ?? Not(ClaimStatus.DRAFT),
      ...titleFilter,
    };

    const [items, totalCount] = await this.claimRepository.findAndCount({
      where: onlyOwn ? own : [own, othersSent],
      // claimId breaks ties, so a claim never shows on two pages
      order: { createdAt: 'DESC', claimId: 'DESC' },
      skip: page * CLAIMS_PAGE_SIZE,
      take: CLAIMS_PAGE_SIZE,
    });

    return { items, totalCount };
  }

  // Finds one claim the current user may see (rule 1).
  // "Not found" is used for both cases, so it doesn't reveal that a hidden claim exists.
  async findOneFor(claimId: string, currentUser: User): Promise<Claim> {
    const claim = await this.claimRepository.findOneBy({ claimId });

    if (!claim || !this.canSee(claim, currentUser))
      throw new NotFoundException('Claim not found.');

    return claim;
  }

  async countWaitingClaim(user: User): Promise<number> {
    if (user.role === UserRole.STAFF) return 0;
    return this.claimRepository.count({
      where: { ownerId: Not(user.userId), status: ClaimStatus.SUBMITTED },
    });
  }

  // Rule 1, in one place, so every read follows the same rule.
  private canSee(claim: Claim, user: User): boolean {
    if (claim.ownerId === user.userId) return true;
    return user.role === UserRole.MANAGER && claim.status !== ClaimStatus.DRAFT;
  }

  // Rules 3, 9 and 15: only the owner can change a claim, and only while it's a draft or rejected.
  // Throws if the change isn't allowed; does nothing if it is.
  assertCanEdit(claim: Claim, user: User): void {
    if (claim.ownerId !== user.userId)
      throw new ForbiddenException(
        'Only the person who made this claim can change or send it.',
      );
    if (claim.status === ClaimStatus.SUBMITTED)
      throw new BadRequestException(
        "This claim is waiting for a manager and can't be changed.",
      );
    if (claim.status === ClaimStatus.APPROVED)
      throw new BadRequestException(
        "This claim has been approved and can't be changed.",
      );
  }

  async updateTitle(
    input: UpdateClaimInput,
    currentUser: User,
  ): Promise<Claim> {
    const claim = await this.findOneFor(input.claimId, currentUser);
    this.assertCanEdit(claim, currentUser);

    if (input.title === undefined || input.title === claim.title) return claim; // nothing changed, so nothing to save or record

    claim.title = input.title;
    claim.updatedAt = new Date();
    return this.saveWithHistory(claim, {
      actor: currentUser,
      action: ClaimEventAction.SAVED,
      statusBefore: claim.status,
    });
  }

  // Rule covered: resending, accepting and rejecting rules

  // Rule 4: send a draft (or resend a rejected claim) to the managers.
  // Rule 14: sending clears any old decision and reason.
  async send(claimId: string, currentUser: User): Promise<Claim> {
    const claim = await this.findOneFor(claimId, currentUser);
    this.assertCanEdit(claim, currentUser); // owner only; not already sent or approved

    if (
      claim.status === ClaimStatus.REJECTED &&
      !this.hasChangedSinceRejection(claim)
    )
      throw new BadRequestException(
        'Change something before resubmitting this claim.',
      );

    if (!claim.title)
      throw new BadRequestException('Add a title before sending.');
    const hasExpense = await this.expenseRepository.existsBy({ claimId });
    if (!hasExpense)
      throw new BadRequestException('Add at least one expense before sending.');

    const statusBefore = claim.status;
    claim.status = ClaimStatus.SUBMITTED;
    claim.decidedById = null;
    claim.decidedAt = null;
    claim.rejectionReason = null;
    return this.saveWithHistory(claim, {
      actor: currentUser,
      action: ClaimEventAction.SENT,
      statusBefore,
    });
  }

  async approve(claimId: string, currentUser: User): Promise<Claim> {
    const claim = await this.findOneFor(claimId, currentUser);
    this.assertCanDecide(claim, currentUser);

    const statusBefore = claim.status;
    claim.status = ClaimStatus.APPROVED;
    claim.decidedById = currentUser.userId;
    claim.decidedAt = new Date();
    claim.rejectionReason = null;
    return this.saveWithHistory(claim, {
      actor: currentUser,
      action: ClaimEventAction.APPROVED,
      statusBefore,
    });
  }

  // Rule 13: the reason is saved so the owner can see it.
  async reject(input: RejectClaimInput, currentUser: User): Promise<Claim> {
    const claim = await this.findOneFor(input.claimId, currentUser);
    this.assertCanDecide(claim, currentUser);

    const statusBefore = claim.status;
    claim.status = ClaimStatus.REJECTED;
    claim.decidedById = currentUser.userId;
    claim.decidedAt = new Date();
    claim.rejectionReason = input.reason;
    return this.saveWithHistory(claim, {
      actor: currentUser,
      action: ClaimEventAction.REJECTED,
      statusBefore,
    });
  }

  // Rules 10, 11, 12: only a manager, only a sent claim, never their own.
  // Throws if the decision isn't allowed; does nothing if it is.
  private assertCanDecide(claim: Claim, user: User): void {
    if (user.role !== UserRole.MANAGER)
      throw new ForbiddenException("You can't do this");
    if (claim.status !== ClaimStatus.SUBMITTED)
      throw new BadRequestException(
        'Only sent claims can be approved or rejected.',
      );
    if (claim.ownerId === user.userId)
      throw new ForbiddenException(
        "You can't approve or reject your own claim.",
      );
  }

  async markChange(
    manager: EntityManager,
    claim: Claim,
    actor: User,
  ): Promise<void> {
    await manager.update(
      Claim,
      { claimId: claim.claimId },
      { updatedAt: new Date() },
    );
    await this.claimEventService.record(manager, {
      claim,
      actor,
      action: ClaimEventAction.SAVED,
      statusBefore: claim.status,
    });
  }

  // True if the owner changed the claim (title or expenses) after the manager rejected it.
  hasChangedSinceRejection(claim: Claim): boolean {
    if (!claim.updatedAt || !claim.decidedAt) return false;
    return claim.updatedAt > claim.decidedAt;
  }

  private saveWithHistory(
    claim: Claim,
    change: {
      actor: User;
      action: ClaimEventAction;
      statusBefore: ClaimStatus | null;
    },
  ): Promise<Claim> {
    return this.dataSource.transaction(async (manager) => {
      const saved = await manager.save(claim);
      await this.claimEventService.record(manager, { claim: saved, ...change });
      return saved;
    });
  }
}
