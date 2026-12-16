import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { User } from '../../user/entities/user.entity.js';
import { ClaimStatus } from '../claim-status.enum.js';
import { Claim } from '../entities/claim.entity.js';
import { ClaimEventAction } from './claim-event-action.enum.js';
import { ClaimEvent } from './claim-event.entity.js';

export type NewClaimEvent = {
  claim: Claim; // the claim after the change
  actor: User;
  action: ClaimEventAction;
  statusBefore: ClaimStatus | null; // null only for CREATED
};

// Rules 26-29. There is deliberately no update or delete here (Rule 28).
@Injectable()
export class ClaimEventService {
  constructor(
    @InjectRepository(ClaimEvent)
    private readonly claimEventRepository: Repository<ClaimEvent>,
  ) {}

  // Rule 27: a claim's history, newest first. The caller has already checked the user may see the claim.
  findByClaim(claimId: string): Promise<ClaimEvent[]> {
    return this.claimEventRepository.find({
      where: { claimId },
      order: { createdAt: 'DESC' },
    });
  }

  // Rule 29: adds the row with the caller's transaction (manager), so the claim change
  // and its history row are saved together or not at all.
  async record(manager: EntityManager, event: NewClaimEvent): Promise<void> {
    await manager.insert(ClaimEvent, {
      claimId: event.claim.claimId,
      actorId: event.actor.userId,
      action: event.action,
      statusBefore: event.statusBefore,
      statusAfter: event.claim.status,
      reason:
        event.action === ClaimEventAction.REJECTED
          ? event.claim.rejectionReason
          : null,
    });
  }
}
