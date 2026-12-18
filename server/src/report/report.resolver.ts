import { Args, Query, Resolver } from '@nestjs/graphql';
import { Roles } from '../auth/roles.decorator.js';
import { UserRole } from '../user/user-role.enum.js';
import { MonthlyReportArgs } from './dto/monthly-report.args.js';
import { MonthlyReport } from './dto/monthly-report.input.js';
import { ReportService } from './report.service.js';

@Resolver()
export class ReportResolver {
  constructor(private readonly reportService: ReportService) {}

  // Rule 23 and 31: managers only. Staff get "You can't do this".
  @Roles(UserRole.MANAGER)
  @Query(() => MonthlyReport)
  monthlyReport(@Args() args: MonthlyReportArgs): Promise<MonthlyReport> {
    return this.reportService.monthlyReport(args.month);
  }
}
