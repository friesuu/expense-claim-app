import { NotFoundException, UseGuards } from '@nestjs/common';
import {
  Args,
  ID,
  Mutation,
  Parent,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Expense } from './expense.entity.js';
import { ExpenseService } from './expense.service.js';
import { AddExpenseInput } from './dto/add-expense.input.js';
import { User } from '../../user/entities/user.entity.js';
import { CurrentUserGuard } from '../../user/current-user.guard.js';
import { CurrentUser } from '../../user/current-use.decorator.js';
import { ExpenseTypeService } from '../../expense-type/expense-type.service.js';
import { ExpenseType } from '../../expense-type/expense-type.entity.js';

@Resolver(() => Expense)
@UseGuards(CurrentUserGuard)
export class ExpenseResolver {
  constructor(
    private readonly expenseService: ExpenseService,
    private readonly expenseTypeService: ExpenseTypeService,
  ) {}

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

  // The expense's type, so screens can show "Taxi" instead of an ID.
  @ResolveField(() => ExpenseType)
  async expenseType(@Parent() expense: Expense): Promise<ExpenseType> {
    const expenseType = await this.expenseTypeService.findOne(
      expense.expenseTypeId,
    );
    if (!expenseType) {
      throw new NotFoundException('Expense type not found.'); // can't happen: foreign key
    }
    return expenseType;
  }
}
