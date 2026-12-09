import { useMutation } from '@apollo/client/react';
import {
  Alert,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { graphql } from '../../gql';
import { formatDay, formatMoney } from '../../format';

const removeExpenseMutation = graphql(`
  mutation RemoveExpense($expenseId: ID!) {
    removeExpense(expenseId: $expenseId)
  }
`);

type ExpenseRow = {
  expenseId: string;
  description: string;
  expenseDate: string;
  amount: string;
  expenseType: { typeName: string };
};

type ExpenseListProps = {
  expenses: ExpenseRow[];
  total: string;
  canEdit: boolean;
  onRemoved: () => void;
};

export function ExpenseList({ expenses, total, canEdit, onRemoved }: ExpenseListProps) {
  const [removeExpense, { loading, error }] = useMutation(removeExpenseMutation);

  async function handleRemove(expenseId: string) {
    try {
      await removeExpense({ variables: { expenseId } });
      onRemoved();
    } catch {
      // The server's message is shown below from `error`
    }
  }

  if (expenses.length === 0) {
    return <Typography sx={{ color: 'text.secondary' }}>No expenses yet.</Typography>;
  }

  return (
    <Stack spacing={1}>
      {error && <Alert severity="error">{error.message}</Alert>}
      <Paper variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Description</TableCell>
              <TableCell align="right">Amount</TableCell>
              {canEdit && <TableCell />}
            </TableRow>
          </TableHead>
          <TableBody>
            {expenses.map((expense) => (
              <TableRow key={expense.expenseId}>
                <TableCell>{formatDay(expense.expenseDate)}</TableCell>
                <TableCell>{expense.expenseType.typeName}</TableCell>
                <TableCell>{expense.description}</TableCell>
                <TableCell align="right">{formatMoney(expense.amount)}</TableCell>
                {canEdit && (
                  <TableCell align="right">
                    <Button
                      size="small"
                      color="error"
                      disabled={loading}
                      onClick={() => handleRemove(expense.expenseId)}
                    >
                      Remove
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
            <TableRow>
              <TableCell colSpan={3} sx={{ fontWeight: 500 }}>
                Total
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 500 }}>
                {formatMoney(total)}
              </TableCell>
              {canEdit && <TableCell />}
            </TableRow>
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}