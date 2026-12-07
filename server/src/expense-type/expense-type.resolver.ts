import { Query, Resolver } from '@nestjs/graphql';
import { ExpenseType } from './expense-type.entity.js';
import { ExpenseTypeService } from './expense-type.service.js';

@Resolver(() => ExpenseType)
export class ExpenseTypeResolver {
  constructor(private readonly expenseTypeService: ExpenseTypeService) {}

  @Query(() => [ExpenseType])
  expenseTypes(): Promise<ExpenseType[]> {
    return this.expenseTypeService.findAll();
  }
}
