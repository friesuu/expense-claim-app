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

@Injectable()
export class ClaimService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
  ) {}

  async create(
    createClaimInput: CreateClaimInput,
    currentUser: User,
  ): Promise<Claim> {
    const claim = this.claimRepository.create({
      ownerId: currentUser.userId,
      title: createClaimInput.title ?? null,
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
}
