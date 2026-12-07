import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { ClaimService } from './claim.service.js';
import { Claim } from './entities/claim.entity.js';
import { CreateClaimInput } from './dto/create-claim.input.js';
import { ParseUUIDPipe } from '@nestjs/common';

@Resolver(() => Claim)
export class ClaimResolver {
  constructor(private readonly claimService: ClaimService) {}

  @Mutation(() => Claim)
  createClaim(
    @Args('createClaimInput') createClaimInput: CreateClaimInput,
  ): Promise<Claim | null> {
    return this.claimService.create(createClaimInput);
  }

  @Query(() => Claim, { name: 'claim', nullable: true })
  findOne(
    @Args('claimId', { type: () => ID }, ParseUUIDPipe) claimId: string,
  ): Promise<Claim | null> {
    return this.claimService.findOne(claimId);
  }
}
