import { Field, Int, ObjectType } from '@nestjs/graphql';

// One row of a report table, e.g. "Taxi: 11 expenses, RM 2074.75"
@ObjectType()
export class ReportRow {
  @Field(() => String)
  name!: string;

  @Field(() => Int, {
    description: 'Expenses (by expense type) or claims (by staff member)',
  })
  count!: number;

  @Field(() => String, { description: 'RM, exact to the cent, e.g. "2074.75"' })
  total!: string;
}

// One table, with its grand total row (Rule 33)
@ObjectType()
export class ReportTable {
  @Field(() => [ReportRow])
  rows!: ReportRow[];

  @Field(() => Int)
  count!: number;

  @Field(() => String)
  total!: string;
}

// Rules 31–34: approved claims for one month, in two tables whose grand totals match
@ObjectType()
export class MonthlyReport {
  @Field(() => String)
  month!: string;

  @Field(() => ReportTable)
  byExpenseType!: ReportTable;

  @Field(() => ReportTable)
  byStaff!: ReportTable;
}
