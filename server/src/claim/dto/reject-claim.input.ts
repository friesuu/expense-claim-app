import { Field, ID, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsUUID, MaxLength } from 'class-validator';
import { trim } from '../../common/transforms.js';

@InputType()
export class RejectClaimInput {
  @Field(() => ID)
  @IsUUID('all', { message: 'Claim not found.' })
  claimId!: string;

  // Rule 13: a rejection needs a reason the owner can read
  @Field()
  @Transform(trim)
  @IsNotEmpty({ message: 'Enter a reason for rejecting this claim.' })
  @MaxLength(500, { message: 'The reason must be 500 characters or fewer.' })
  reason!: string;
}
