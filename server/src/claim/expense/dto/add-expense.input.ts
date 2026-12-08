import { Field, ID, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  IsISO8601,
  IsNotEmpty,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import { trim } from '../../../common/transforms.js';

@InputType()
export class AddExpenseInput {
  @Field(() => ID)
  @IsUUID('all', { message: 'Claim not found.' })
  claimId!: string;

  @Field(() => ID)
  @IsUUID('all', { message: 'Choose an expense type.' })
  expenseTypeId!: string;

  // Rule 5: a description is required
  @Field()
  @Transform(trim)
  @IsNotEmpty({ message: 'Add a description.' })
  @MaxLength(500, {
    message: 'The description must be 500 characters or fewer.',
  })
  description!: string;

  // Rule 7's format check; "not in the future" is checked in the service
  @Field({ description: 'YYYY-MM-DD' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Enter the date as YYYY-MM-DD.' })
  @IsISO8601({ strict: true }, { message: 'Enter a real date.' })
  expenseDate!: string;

  // Rule 8's format check: digits, then at most 2 decimals. "More than 0" is checked in the service.
  @Field({ description: 'Amount in RM, e.g. "10.50"' })
  @Matches(/^\d{1,19}(\.\d{1,2})?$/, {
    message: 'Enter an amount like 10.50, with no more than 2 decimal places.',
  })
  amount!: string;
}
