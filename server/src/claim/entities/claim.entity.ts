import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ClaimStatus } from '../claim-status.enum.js';

@ObjectType()
@Entity('claim')
export class Claim {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'claim_id' })
  claimId!: string;

  @Field(() => String, { nullable: true })
  @Column('text', { name: 'title', nullable: true })
  title!: string | null;

  @Field(() => ClaimStatus)
  @Column({ name: 'status', type: 'text' })
  status!: ClaimStatus;

  @Field(() => ID)
  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId!: string;

  @Field(() => ID, { nullable: true })
  @Column({ name: 'decided_by_id', type: 'uuid', nullable: true })
  decidedById!: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason!: string | null;

  @Field(() => Date, { nullable: true })
  @Column({ name: 'decided_at', type: 'timestamptz', nullable: true })
  decidedAt!: Date | null;

  @Field()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Field(() => Date, { nullable: true })
  @Column({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt!: Date | null;
}
