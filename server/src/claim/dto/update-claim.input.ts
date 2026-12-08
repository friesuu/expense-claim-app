import { Field, ID, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsOptional, IsUUID, MaxLength } from 'class-validator';
import { trimToNull } from '../../common/transforms.js';

@InputType()
export class UpdateClaimInput {
  @Field(() => ID)
  @IsUUID('all', { message: 'Claim not found.' })
  claimId!: string;

  // Blank or left out = no title, which a draft allows (rule 2)
  @Field(() => String, { nullable: true })
  @Transform(trimToNull)
  @IsOptional()
  @MaxLength(200, { message: 'The title must be 200 characters or fewer.' })
  title?: string | null;
}
