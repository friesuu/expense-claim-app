import {
  Resolver,
  Query,
  Mutation,
  Args,
  ID,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { ClaimService } from './claim.service.js';
import { Claim } from './entities/claim.entity.js';
import { CreateClaimInput } from './dto/create-claim.input.js';
import { ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { CurrentUserGuard } from '../user/current-user.guard.js';
import { User } from '../user/entities/user.entity.js';
import { CurrentUser } from '../user/current-use.decorator.js';
import { ClaimStatus } from './claim-status.enum.js';
import { ExpenseService } from './expense/expense.service.js';
import { Expense } from './expense/expense.entity.js';
import { UpdateClaimInput } from './dto/update-claim.input.js';
import { RejectClaimInput } from './dto/reject-claim.input.js';

@Resolver(() => Claim)
@UseGuards(CurrentUserGuard)
export class ClaimResolver {
  constructor(
    private readonly claimService: ClaimService,
    private readonly expenseService: ExpenseService,
  ) {}

  @Mutation(() => Claim)
  createClaim(
    @Args('createClaimInput') createClaimInput: CreateClaimInput,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.create(createClaimInput, currentUser);
  }

  @Query(() => [Claim])
  claims(
    @CurrentUser() currentUser: User,
    @Args('status', { type: () => ClaimStatus, nullable: true })
    status?: ClaimStatus,
  ): Promise<Claim[]> {
    return this.claimService.findAllFor(currentUser, status);
  }

  @Query(() => Claim)
  claim(
    @Args('claimId', { type: () => ID }) claimId: string,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.findOneFor(claimId, currentUser);
  }

  @ResolveField(() => [Expense])
  expenses(@Parent() claim: Claim): Promise<Expense[]> {
    return this.expenseService.findByClaim(claim.claimId);
  }

  @Mutation(() => Claim)
  updateClaim(
    @Args('input') input: UpdateClaimInput,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.updateTitle(input, currentUser);
  }

  // Resend, Approve and Rejecting claim
  @Mutation(() => Claim)
  sendClaim(
    @Args('claimId', { type: () => ID }) claimId: string,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.send(claimId, currentUser);
  }

  @Mutation(() => Claim)
  approveClaim(
    @Args('claimId', { type: () => ID }) claimId: string,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.approve(claimId, currentUser);
  }

  @Mutation(() => Claim)
  rejectClaim(
    @Args('input') input: RejectClaimInput,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.reject(input, currentUser);
  }

  // Rule 16: worked out on the server from the expenses, never sent by the screen.
  @ResolveField(() => String, {
    description: 'Total in RM, exact to the cent, e.g. "30.30"',
  })
  total(@Parent() claim: Claim): Promise<string> {
    return this.expenseService.totalFor(claim.claimId);
  }
}
