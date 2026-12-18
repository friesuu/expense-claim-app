import { ArgsType, Field } from '@nestjs/graphql';
import { Matches } from 'class-validator';

@ArgsType()
export class MonthlyReportArgs {
  // A month in Malaysia time, e.g. "2026-12"
  @Field(() => String)
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Choose a month like 2026-12.',
  })
  month!: string;
}
