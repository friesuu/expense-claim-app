import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExpenseType } from './expense-type.entity.js';

@Injectable()
export class ExpenseTypeService {
  constructor(
    @InjectRepository(ExpenseType)
    private readonly expenseTypeRepository: Repository<ExpenseType>,
  ) {}

  findAll(): Promise<ExpenseType[]> {
    return this.expenseTypeRepository.find({ order: { typeName: 'ASC' } });
  }

  findOne(expenseTypeId: string): Promise<ExpenseType | null> {
    return this.expenseTypeRepository.findOneBy({ expenseTypeId });
  }
  // one method per job: find, create, and so on
}
