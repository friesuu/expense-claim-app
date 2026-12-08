import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Resolver } from '@nestjs/graphql';
import { Expense } from './expense.entity.js';
import { ExpenseService } from './expense.service.js';
import { AddExpenseInput } from './dto/add-expense.input.js';
import { User } from '../../user/entities/user.entity.js';
import { CurrentUserGuard } from '../../user/current-user.guard.js';
import { CurrentUser } from '../../user/current-use.decorator.js';

@Resolver(() => Expense)
@UseGuards(CurrentUserGuard)
export class ExpenseResolver {
  constructor(private readonly expenseService: ExpenseService) {}

  @Mutation(() => Expense)
  addExpense(
    @Args('input') input: AddExpenseInput,
    @CurrentUser() currentUser: User,
  ): Promise<Expense> {
    return this.expenseService.add(input, currentUser);
  }

  @Mutation(() => Boolean)
  removeExpense(
    @Args('expenseId', { type: () => ID }) expenseId: string,
    @CurrentUser() currentUser: User,
  ): Promise<boolean> {
    return this.expenseService.remove(expenseId, currentUser);
  }
}
