import { Module } from '@nestjs/common';
import { ClaimService } from './claim.service.js';
import { ClaimResolver } from './claim.resolver.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Claim } from './entities/claim.entity.js';
import { UserModule } from '../user/user.module.js';
import { ExpenseResolver } from './expense/expense.resolver.js';
import { ExpenseService } from './expense/expense.service.js';
import { ExpenseTypeModule } from '../expense-type/expense-type.module.js';
import { Expense } from './expense/expense.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Claim, Expense]),
    UserModule,
    ExpenseTypeModule,
  ],
  providers: [ClaimResolver, ClaimService, ExpenseResolver, ExpenseService],
})
export class ClaimModule {}
