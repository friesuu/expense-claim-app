import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateClaimInput } from './dto/create-claim.input.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Claim } from './entities/claim.entity.js';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { ClaimStatus } from './claim-status.enum.js';
import { User } from '../user/entities/user.entity.js';
import { UserRole } from '../user/user-role.enum.js';
import { UpdateClaimInput } from './dto/update-claim.input.js';
import { Expense } from './expense/expense.entity.js';
import { RejectClaimInput } from './dto/reject-claim.input.js';

@Injectable()
export class ClaimService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
  ) {}

  async create(input: CreateClaimInput, currentUser: User): Promise<Claim> {
    const claim = this.claimRepository.create({
      ownerId: currentUser.userId,
      title: input.title ?? null,
      status: ClaimStatus.DRAFT,
    });

    // Saving to database
    return this.claimRepository.save(claim);
  }

  // Rule 1: staff see only their own claims.
  // Managers also see other people's claims once they've been sent (anything but a draft).
  findAllFor(currentUser: User, status?: ClaimStatus): Promise<Claim[]> {
    const statusFilter = status ? { status } : {};
    const own: FindOptionsWhere<Claim> = {
      ownerId: currentUser.userId,
      ...statusFilter,
    };

    // Staff, or a manager asking only for drafts: own claims only
    // (nobody may see someone else's draft)
    if (currentUser.role === UserRole.STAFF || status === ClaimStatus.DRAFT) {
      return this.claimRepository.find({
        where: own,
        order: { createdAt: 'DESC' },
      });
    }

    // Manager: own claims OR other people's sent claims
    const othersSent: FindOptionsWhere<Claim> = {
      ownerId: Not(currentUser.userId),
      status: status ?? Not(ClaimStatus.DRAFT),
    };

    return this.claimRepository.find({
      where: [own, othersSent],
      order: { createdAt: 'DESC' },
    });
  }

  // Finds one claim the current user may see (rule 1).
  // "Not found" is used for both cases, so it doesn't reveal that a hidden claim exists.
  async findOneFor(claimId: string, currentUser: User): Promise<Claim> {
    const claim = await this.claimRepository.findOneBy({ claimId });

    if (!claim || !this.canSee(claim, currentUser)) {
      throw new NotFoundException('Claim not found.');
    }

    return claim;
  }

  // Rule 1, in one place, so every read follows the same rule.
  private canSee(claim: Claim, user: User): boolean {
    if (claim.ownerId === user.userId) return true;
    return user.role === UserRole.MANAGER && claim.status !== ClaimStatus.DRAFT;
  }

  // Rules 3, 9 and 15: only the owner can change a claim, and only while it's a draft or rejected.
  // Throws if the change isn't allowed; does nothing if it is.
  assertCanEdit(claim: Claim, user: User): void {
    if (claim.ownerId !== user.userId) {
      throw new ForbiddenException(
        'Only the person who made this claim can change or send it.',
      );
    }
    if (claim.status === ClaimStatus.SUBMITTED) {
      throw new BadRequestException(
        "This claim is waiting for a manager and can't be changed.",
      );
    }
    if (claim.status === ClaimStatus.APPROVED) {
      throw new BadRequestException(
        "This claim has been approved and can't be changed.",
      );
    }
  }

  async updateTitle(
    input: UpdateClaimInput,
    currentUser: User,
  ): Promise<Claim> {
    const claim = await this.findOneFor(input.claimId, currentUser);
    this.assertCanEdit(claim, currentUser);

    if (input.title !== undefined && input.title !== claim.title) {
      claim.title = input.title; // Prevents title from being wiped when other fields are changed in the future
      claim.updatedAt = new Date();
    }
    return this.claimRepository.save(claim);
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
    ) {
      throw new BadRequestException(
        'Change something before resubmitting this claim.',
      );
    }

    if (!claim.title) {
      throw new BadRequestException('Add a title before sending.');
    }
    const hasExpense = await this.expenseRepository.existsBy({ claimId });
    if (!hasExpense) {
      throw new BadRequestException('Add at least one expense before sending.');
    }

    claim.status = ClaimStatus.SUBMITTED;
    claim.decidedById = null;
    claim.decidedAt = null;
    claim.rejectionReason = null;
    return this.claimRepository.save(claim);
  }

  async approve(claimId: string, currentUser: User): Promise<Claim> {
    const claim = await this.findOneFor(claimId, currentUser);
    this.assertCanDecide(claim, currentUser);

    claim.status = ClaimStatus.APPROVED;
    claim.decidedById = currentUser.userId;
    claim.decidedAt = new Date();
    claim.rejectionReason = null;
    return this.claimRepository.save(claim);
  }

  // Rule 13: the reason is saved so the owner can see it.
  async reject(input: RejectClaimInput, currentUser: User): Promise<Claim> {
    const claim = await this.findOneFor(input.claimId, currentUser);
    this.assertCanDecide(claim, currentUser);

    claim.status = ClaimStatus.REJECTED;
    claim.decidedById = currentUser.userId;
    claim.decidedAt = new Date();
    claim.rejectionReason = input.reason;
    return this.claimRepository.save(claim);
  }

  // Rules 10, 11, 12: only a manager, only a sent claim, never their own.
  // Throws if the decision isn't allowed; does nothing if it is.
  private assertCanDecide(claim: Claim, user: User): void {
    if (user.role !== UserRole.MANAGER)
      throw new ForbiddenException(
        'Only managers can approve or reject claims.',
      );
    if (claim.status !== ClaimStatus.SUBMITTED)
      throw new BadRequestException(
        'Only sent claims can be approved or rejected.',
      );
    if (claim.ownerId === user.userId)
      throw new ForbiddenException(
        "You can't approve or reject your own claim.",
      );
  }

  async markChange(claimId: string) {
    await this.claimRepository.update({ claimId }, { updatedAt: new Date() });
  }

  // True if the owner changed the claim (title or expenses) after the manager rejected it.
  hasChangedSinceRejection(claim: Claim): boolean {
    if (!claim.updatedAt || !claim.decidedAt) return false;
    return claim.updatedAt > claim.decidedAt;
  }
}
