import { useQuery } from '@apollo/client/react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router';
import { useCurrentUser } from '../auth/useCurrentUser';
import { formatMoney } from '../format';
import { graphql } from '../gql';
import type { MonthlyReportQuery } from '../gql/graphql';
import { todayInMalaysia } from '../rules';
import { useState } from 'react';
import { downloadReportExcel } from '../report/exportReport';

// Rules 31–35: approved claims for one month, added up by the server in two tables.
const monthlyReportQuery = graphql(`
  query MonthlyReport($month: String!) {
    monthlyReport(month: $month) {
      month
      byExpenseType {
        count
        total
        rows {
          name
          count
          total
        }
      }
      byStaff {
        count
        total
        rows {
          name
          count
          total
        }
      }
    }
  }
`);

type ReportTableData = MonthlyReportQuery['monthlyReport']['byExpenseType'];

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function ReportPage() {
  const { currentUser } = useCurrentUser();
  const isManager = currentUser?.role === 'MANAGER';

  // The month lives in the address (?month=2026-12), so refresh and Back keep it.
  // No month, or a broken one: this month in Malaysia time.
  const [searchParams, setSearchParams] = useSearchParams();
  const [exportError, setExportError] = useState('');
  const thisMonth = todayInMalaysia().slice(0, 7); // "2026-12-17" → "2026-12"
  const asked = searchParams.get('month') ?? '';
  const month = MONTH_PATTERN.test(asked) ? asked : thisMonth;

  const { data, loading, error } = useQuery(monthlyReportQuery, {
    variables: { month },
    skip: !isManager, // staff can't see the report (rule 23), so don't even ask
    fetchPolicy: 'cache-and-network',
  });

  if (!isManager) {
    return <Alert severity="info">You can't do this</Alert>;
  }

  const report = data?.monthlyReport;
  const isEmpty = report?.byExpenseType.rows.length === 0;

  async function handleExport() {
    if (!report) return;
    setExportError('');
    try {
      await downloadReportExcel(report);
    } catch {
      setExportError("Couldn't make the Excel file. Please try again.");
    }
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={2} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" component="h1">
            Monthly report
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Approved claims, by the month they were approved (Malaysia time)
          </Typography>
        </Box>

        <DatePicker
          label="Month"
          views={['year', 'month']}
          openTo="month"
          format="MMMM YYYY"
          value={dayjs(`${month}-01`)}
          maxDate={dayjs(`${thisMonth}-01`)}
          onChange={(value) => {
            if (value?.isValid()) setSearchParams({ month: value.format('YYYY-MM') });
          }}
          slotProps={{ textField: { size: 'small' } }}
        />

        <Button variant="contained" onClick={handleExport} disabled={!report || isEmpty}>
          Export to Excel
        </Button>
      </Stack>

      {exportError && <Alert severity="error">{exportError}</Alert>}

      {error ? (
        <Alert severity="error">{error.message}</Alert>
      ) : !report ? (
        loading && <CircularProgress aria-label="Loading the report" />
      ) : isEmpty ? (
        // Rule 35
        <Alert severity="info">No approved claims this month</Alert>
      ) : (
        <>
          <ReportTable
            title="By expense type"
            nameHeader="Expense type"
            countHeader="Expenses"
            table={report.byExpenseType}
          />
          <ReportTable
            title="By staff member"
            nameHeader="Staff member"
            countHeader="Claims"
            table={report.byStaff}
          />
        </>
      )}
    </Stack>
  );
}

type ReportTableProps = {
  title: string;
  nameHeader: string;
  countHeader: string;
  table: ReportTableData;
};

// One table with its grand total at the bottom (rule 33). Every number comes from the server.
function ReportTable({ title, nameHeader, countHeader, table }: ReportTableProps) {
  return (
    <Stack spacing={1}>
      <Typography variant="h6" component="h2">
        {title}
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{nameHeader}</TableCell>
            <TableCell align="right">{countHeader}</TableCell>
            <TableCell align="right">Total</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {table.rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell align="right">{row.count}</TableCell>
              <TableCell align="right">{formatMoney(row.total)}</TableCell>
            </TableRow>
          ))}
          <TableRow sx={{ '& td': { fontWeight: 600, borderBottom: 0 } }}>
            <TableCell>Grand total</TableCell>
            <TableCell align="right">{table.count}</TableCell>
            <TableCell align="right">{formatMoney(table.total)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Stack>
  );
}