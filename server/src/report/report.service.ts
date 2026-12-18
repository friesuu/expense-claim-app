import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MonthlyReport, ReportTable } from './dto/monthly-report.input.js';

// Rule 32: approved claims, picked by the month they were approved in Malaysia time.
// decided_at is a moment in time; AT TIME ZONE turns it into Malaysia's clock time,
// date_trunc cuts it to the 1st of that month, and that must equal the month asked for ($1).
const APPROVED_IN_MONTH = `
  c.status = 'APPROVED'
  AND date_trunc('month', c.decided_at AT TIME ZONE 'Asia/Kuala_Lumpur') = $1::timestamp
`;

// Rules 33–34: PostgreSQL does all the adding.
// ROLLUP adds one extra row, the grand total, where GROUPING(...) is 1.
// The total is sent as text so no cents are lost on the way.
const BY_EXPENSE_TYPE = `
  SELECT
    t.type_name AS name,
    count(*)::int AS count,
    coalesce(sum(e.amount), 0)::numeric(21, 2)::text AS total,
    GROUPING(t.type_name) = 1 AS is_grand_total
  FROM claim c
  JOIN expense e ON e.claim_id = c.claim_id
  JOIN expense_type t ON t.expense_type_id = e.expense_type_id
  WHERE ${APPROVED_IN_MONTH}
  GROUP BY ROLLUP (t.type_name)
  ORDER BY GROUPING(t.type_name), t.type_name
`;

const BY_STAFF = `
  SELECT
    u.name AS name,
    count(DISTINCT c.claim_id)::int AS count,
    coalesce(sum(e.amount), 0)::numeric(21, 2)::text AS total,
    GROUPING(u.user_id) = 1 AS is_grand_total
  FROM claim c
  JOIN expense e ON e.claim_id = c.claim_id
  JOIN app_user u ON u.user_id = c.owner_id
  WHERE ${APPROVED_IN_MONTH}
  GROUP BY ROLLUP ((u.user_id, u.name))
  ORDER BY GROUPING(u.user_id), u.name
`;

type RawRow = {
  name: string | null;
  count: number;
  total: string;
  is_grand_total: boolean;
};

@Injectable()
export class ReportService {
  constructor(private readonly dataSource: DataSource) {}

  // month is "YYYY-MM", already checked by MonthlyReportArgs
  async monthlyReport(month: string): Promise<MonthlyReport> {
    const firstDay = `${month}-01`;
    const [byExpenseType, byStaff] = await Promise.all([
      this.table(BY_EXPENSE_TYPE, firstDay),
      this.table(BY_STAFF, firstDay),
    ]);
    return { month, byExpenseType, byStaff };
  }

  private async table(sql: string, firstDay: string): Promise<ReportTable> {
    const rawRows: RawRow[] = await this.dataSource.query(sql, [firstDay]);

    // ROLLUP always adds the grand total row, even for an empty month (count 0, total "0.00")
    const grandTotal = rawRows.find((row) => row.is_grand_total);
    const rows = rawRows
      .filter((row) => !row.is_grand_total)
      .map((row) => ({
        name: row.name ?? '',
        count: row.count,
        total: row.total,
      }));

    return {
      rows,
      count: grandTotal?.count ?? 0,
      total: grandTotal?.total ?? '0.00',
    };
  }
}
