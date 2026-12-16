import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ClaimStatus } from '../claim-status.enum.js';
import { ClaimEventAction } from './claim-event-action.enum.js';

// One row of a claim's history (Rule 26). Rows are only ever added (Rule 28).
@ObjectType()
@Entity('claim_event')
export class ClaimEvent {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'claim_event_id' })
  claimEventId!: string;

  @Field(() => ID)
  @Column({ name: 'claim_id', type: 'uuid' })
  claimId!: string;

  @Field(() => ID)
  @Column({ name: 'actor_id', type: 'uuid' })
  actorId!: string;

  @Field(() => ClaimEventAction)
  @Column({ name: 'action', type: 'text' })
  action!: ClaimEventAction;

  @Field(() => ClaimStatus, { nullable: true })
  @Column({ name: 'status_before', type: 'text', nullable: true })
  statusBefore!: ClaimStatus | null;

  @Field(() => ClaimStatus)
  @Column({ name: 'status_after', type: 'text' })
  statusAfter!: ClaimStatus;

  @Field(() => String, { nullable: true })
  @Column({ name: 'reason', type: 'text', nullable: true })
  reason!: string | null;

  @Field()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
