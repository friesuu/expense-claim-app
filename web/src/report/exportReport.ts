import type { MonthlyReportQuery } from '../gql/graphql';

type Report = MonthlyReportQuery['monthlyReport'];
type ReportTable = Report['byExpenseType'];
type Workbook = import('exceljs').Workbook;

// Rule 36: the report as an Excel file, one sheet per table.
// Amounts are real numbers (so Excel can add them) shown with 2 decimals.
export async function downloadReportExcel(report: Report): Promise<void> {
  // exceljs is big, so it's only loaded when someone clicks the button
  const { Workbook } = (await import('exceljs')).default;
  const workbook = new Workbook();

  addSheet(workbook, 'By expense type', 'Expense type', 'Expenses', report.byExpenseType);
  addSheet(workbook, 'By staff member', 'Staff member', 'Claims', report.byStaff);

  const data = await workbook.xlsx.writeBuffer();
  const file = new Blob([data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  // Let the browser save it, e.g. "monthly-report-2026-12.xlsx"
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `monthly-report-${report.month}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}

function addSheet(
  workbook: Workbook,
  sheetName: string,
  nameHeader: string,
  countHeader: string,
  table: ReportTable,
) {
  const sheet = workbook.addWorksheet(sheetName);
  sheet.columns = [
    { header: nameHeader, key: 'name', width: 24 },
    { header: countHeader, key: 'count', width: 12 },
    { header: 'Total (RM)', key: 'total', width: 16, style: { numFmt: '0.00' } },
  ];
  sheet.getRow(1).font = { bold: true };

  // The server sends money as text ("2074.75"); Excel needs a number
  for (const row of table.rows) {
    sheet.addRow({ name: row.name, count: row.count, total: Number(row.total) });
  }

  // The grand total is the server's, the same one the screen shows
  const grandTotal = sheet.addRow({
    name: 'Grand total',
    count: table.count,
    total: Number(table.total),
  });
  grandTotal.font = { bold: true };
}