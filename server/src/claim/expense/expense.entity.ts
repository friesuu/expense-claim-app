import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@ObjectType()
@Entity('expense')
export class Expense {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'expense_id' })
  expenseId!: string;

  @Field()
  @Column({ name: 'description', type: 'text' })
  description!: string;

  @Field()
  @Column({ name: 'amount', type: 'numeric', precision: 21, scale: 2 })
  amount!: string;

  @Field()
  @Column({ name: 'date', type: 'date' })
  expenseDate!: string;

  @Field(() => ID)
  @Column({ name: 'expense_type_id', type: 'uuid' })
  expenseTypeId!: string;

  @Field(() => ID)
  @Column({ name: 'claim_id', type: 'uuid' })
  claimId!: string;
}
