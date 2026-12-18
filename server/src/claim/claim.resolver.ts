import { NotFoundException } from '@nestjs/common';
import {
  Args,
  ID,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Roles } from '../auth/roles.decorator.js';
import { CurrentUser } from '../user/current-use.decorator.js';
import { User } from '../user/entities/user.entity.js';
import { UserRole } from '../user/user-role.enum.js';
import { UserService } from '../user/user.service.js';
import { ClaimService } from './claim.service.js';
import { ClaimListArgs } from './dto/claim-list.args.js';
import { ClaimPage } from './dto/claim-page.js';
import { CreateClaimInput } from './dto/create-claim.input.js';
import { RejectClaimInput } from './dto/reject-claim.input.js';
import { UpdateClaimInput } from './dto/update-claim.input.js';
import { Claim } from './entities/claim.entity.js';
import { ClaimEventService } from './event/claim-event-service.js';
import { ClaimEvent } from './event/claim-event.entity.js';
import { Expense } from './expense/expense.entity.js';
import { ExpenseService } from './expense/expense.service.js';

@Resolver(() => Claim)
export class ClaimResolver {
  constructor(
    private readonly claimService: ClaimService,
    private readonly expenseService: ExpenseService,
    private readonly userService: UserService,
    private readonly claimEventService: ClaimEventService,
  ) {}

  @Mutation(() => Claim)
  createClaim(
    @Args('input') input: CreateClaimInput,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.create(input, currentUser);
  }

  @Query(() => ClaimPage)
  claims(
    @CurrentUser() currentUser: User,
    @Args() args: ClaimListArgs,
  ): Promise<ClaimPage> {
    return this.claimService.findPageFor(currentUser, args);
  }

  @Query(() => Claim)
  claim(
    @Args('claimId', { type: () => ID }) claimId: string,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.findOneFor(claimId, currentUser);
  }

  @Roles(UserRole.MANAGER)
  @Query(() => Int)
  waitingDecisionsCount(@CurrentUser() currentUser: User): Promise<number> {
    return this.claimService.countWaitingClaim(currentUser);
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

  @Roles(UserRole.MANAGER)
  @Mutation(() => Claim)
  approveClaim(
    @Args('claimId', { type: () => ID }) claimId: string,
    @CurrentUser() currentUser: User,
  ): Promise<Claim> {
    return this.claimService.approve(claimId, currentUser);
  }

  @Roles(UserRole.MANAGER)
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

  // The person who made the claim, so screens can show their name.
  @ResolveField(() => User)
  async owner(@Parent() claim: Claim): Promise<User> {
    const owner = await this.userService.findOne(claim.ownerId);
    if (!owner) throw new NotFoundException('Owner not found.'); // can't happen: the database's foreign key guarantees an owner
    return owner;
  }

  // The manager who approved or rejected the claim; null until someone decides.
  @ResolveField(() => User, { nullable: true })
  decidedBy(@Parent() claim: Claim): Promise<User | null> | null {
    return claim.decidedById
      ? this.userService.findOne(claim.decidedById)
      : null;
  }

  // Lets the screen know whether a rejected claim has been fixed, so it can enable "Resubmit".
  @ResolveField(() => Boolean)
  hasChangedSinceRejection(@Parent() claim: Claim): boolean {
    return this.claimService.hasChangedSinceRejection(claim);
  }

  @ResolveField(() => [ClaimEvent])
  history(@Parent() claim: Claim): Promise<ClaimEvent[]> {
    return this.claimEventService.findByClaim(claim.claimId);
  }
}
