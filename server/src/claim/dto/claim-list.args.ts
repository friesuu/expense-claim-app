import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, MaxLength, Min } from 'class-validator';
import { trimToNull } from '../../common/transforms.js';
import { ClaimStatus } from '../claim-status.enum.js';

// Rule 37: which page of the claim list to send, and what to filter it by.
@ArgsType()
export class ClaimListArgs {
  // Counted from 0, like the Data Grid does
  @Field(() => Int, { defaultValue: 0 })
  @IsInt()
  @Min(0, { message: 'Page must be 0 or more.' })
  page: number = 0;

  // Part of a title. Blank means no search.
  @Field(() => String, { nullable: true })
  @Transform(trimToNull)
  @IsOptional()
  @MaxLength(200, { message: 'The search must be 200 characters or fewer.' })
  search?: string | null;

  @Field(() => ClaimStatus, { nullable: true })
  @IsOptional()
  @IsEnum(ClaimStatus)
  status?: ClaimStatus | null;
}
