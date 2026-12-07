import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@ObjectType()
@Entity('expense_type')
export class ExpenseType {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'expense_type_id' })
  expenseTypeId!: string;

  @Field()
  @Column({ name: 'type_name', type: 'text' })
  typeName!: string;

  @Field()
  @Column({ name: 'is_active', type: 'boolean' })
  isActive!: boolean;
}
