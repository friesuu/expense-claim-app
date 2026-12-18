import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Claim } from '../entities/claim.entity.js';

// One page of the claim list, plus how many claims match in total,
// so the Data Grid can show "21–40 of 68".
@ObjectType()
export class ClaimPage {
  @Field(() => [Claim])
  items!: Claim[];

  @Field(() => Int)
  totalCount!: number;
}
