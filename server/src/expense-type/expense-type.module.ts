import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpenseType } from './expense-type.entity.js';
import { ExpenseTypeService } from './expense-type.service.js';
import { ExpenseTypeResolver } from './expense-type.resolver.js';

@Module({
  imports: [TypeOrmModule.forFeature([ExpenseType])],
  providers: [ExpenseTypeService, ExpenseTypeResolver],
  exports: [ExpenseTypeService],
})
export class ExpenseTypeModule {}
