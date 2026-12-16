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
import { ClaimEventResolver } from './event/claim-event.resolver.js';
import { ClaimEventService } from './event/claim-event-service.js';
import { ClaimEvent } from './event/claim-event.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Claim, Expense, ClaimEvent]),
    UserModule,
    ExpenseTypeModule,
  ],
  providers: [
    ClaimResolver,
    ClaimService,
    ExpenseResolver,
    ExpenseService,
    ClaimEventResolver,
    ClaimEventService,
  ],
})
export class ClaimModule {}
