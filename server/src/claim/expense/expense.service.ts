import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import BigNumber from 'bignumber.js';
import { Expense } from './expense.entity.js';
import { AddExpenseInput } from './dto/add-expense.input.js';
import { ClaimService } from '../claim.service.js';
import { ExpenseTypeService } from '../../expense-type/expense-type.service.js';
import { User } from '../../user/entities/user.entity.js';
import { sumAmounts } from '../../common/money.js';

// Today's date in Malaysia as 'YYYY-MM-DD' (the server's own clock may use another time zone).
function todayInMalaysia(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
  }).format(new Date());
}

@Injectable()
export class ExpenseService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
    private readonly claimService: ClaimService,
    private readonly expenseTypeService: ExpenseTypeService,
    private readonly dataSource: DataSource,
  ) {}

  // All expenses of one claim, oldest date first.
  findByClaim(claimId: string): Promise<Expense[]> {
    return this.expenseRepository.find({
      where: { claimId },
      order: { expenseDate: 'ASC' },
    });
  }

  async add(input: AddExpenseInput, currentUser: User): Promise<Expense> {
    // Rules 1, 3, 9, 15: the claim must be visible, owned by this user, and still editable
    const claim = await this.claimService.findOneFor(
      input.claimId,
      currentUser,
    );
    this.claimService.assertCanEdit(claim, currentUser);

    // Rule 6: the type must exist and still be in use
    const expenseType = await this.expenseTypeService.findOne(
      input.expenseTypeId,
    );
    if (!expenseType) throw new BadRequestException('Choose an expense type.');
    if (!expenseType.isActive)
      throw new BadRequestException(
        'This expense type is no longer used. Choose another type.',
      );

    // Rule 7: not in the future (Malaysia time)
    if (input.expenseDate > todayInMalaysia())
      throw new BadRequestException("The date can't be in the future.");

    // Rule 8: more than RM0.00
    if (!new BigNumber(input.amount).isGreaterThan(0))
      throw new BadRequestException('Enter an amount more than RM0.00.');

    const expense = this.expenseRepository.create({
      claimId: claim.claimId,
      expenseTypeId: expenseType.expenseTypeId,
      description: input.description,
      expenseDate: input.expenseDate,
      amount: input.amount,
    });

    return this.dataSource.transaction(async (manager) => {
      const saved = await manager.save(expense);
      await this.claimService.markChange(manager, claim, currentUser);
      return saved;
    });
  }

  async remove(expenseId: string, currentUser: User): Promise<boolean> {
    const expense = await this.expenseRepository.findOneBy({ expenseId });
    if (!expense) throw new NotFoundException('Expense not found.');

    // The same claim rules as adding
    const claim = await this.claimService.findOneFor(
      expense.claimId,
      currentUser,
    );
    this.claimService.assertCanEdit(claim, currentUser);

    await this.dataSource.transaction(async (manager) => {
      await manager.delete(Expense, { expenseId });
      await this.claimService.markChange(manager, claim, currentUser);
    });
    return true;
  }

  // Claim totol rule
  // Rule 16: the claim's total in RM, exact to the cent.
  async totalFor(claimId: string): Promise<string> {
    const expenses = await this.findByClaim(claimId);
    return sumAmounts(expenses.map((expense) => expense.amount));
  }
}
