import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dayjs from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Alert, Box, Button, InputAdornment, MenuItem, Stack, TextField } from '@mui/material';
import { graphql } from '../../gql';
import { AMOUNT_PATTERN, isMoreThanZero, todayInMalaysia } from '../../rules';

const addExpenseMutation = graphql(`
  mutation AddExpense($input: AddExpenseInput!) {
    addExpense(input: $input) {
      expenseId
    }
  }
`);

// Rules 5–8, with the same messages as the server
const expenseSchema = z.object({
  expenseTypeId: z.string().min(1, 'Choose an expense type.'),
  description: z
    .string()
    .trim()
    .min(1, 'Add a description.')
    .max(500, 'The description must be 500 characters or fewer.'),
  expenseDate: z
    .string()
    .min(1, 'Choose a date.')
    .refine((day) => day <= todayInMalaysia(), "The date can't be in the future."),
  amount: z
    .string()
    .trim()
    .regex(AMOUNT_PATTERN, 'Enter an amount like 10.50, with no more than 2 decimal places.')
    .pipe(
        z.string().refine(isMoreThanZero, 'Enter an amount more than RM0.00.'),
    ),
});

type ExpenseTypeOption = { expenseTypeId: string; typeName: string };

type AddExpenseFormProps = {
  claimId: string;
  expenseTypes: ExpenseTypeOption[];
  onAdded: () => void;
};

const EMPTY = { expenseTypeId: '', description: '', expenseDate: '', amount: '' };

export function AddExpenseForm({ claimId, expenseTypes, onAdded }: AddExpenseFormProps) {
  const [addExpense, { loading, error }] = useMutation(addExpenseMutation);
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: EMPTY,
  });

  async function onSubmit(values: z.output<typeof expenseSchema>) {
    try {
      await addExpense({ variables: { input: { claimId, ...values } } });
      reset(EMPTY); // clear the form for the next expense
      onAdded();    // let the page reload the claim
    } catch {
      // The server's message is shown below from `error`
    }
  }

  return (
    <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error.message}</Alert>}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Controller
            name="expenseTypeId"
            control={control}
            render={({ field: { ref, ...field }, fieldState }) => (
              <TextField
                {...field}
                inputRef={ref}
                select
                label="Type"
                size="small"
                sx={{ minWidth: 160 }}
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              >
                {expenseTypes.map((type) => (
                  <MenuItem key={type.expenseTypeId} value={type.expenseTypeId}>
                    {type.typeName}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name="expenseDate"
            control={control}
            render={({ field, fieldState }) => (
              <DatePicker
                label="Date"
                format="DD/MM/YYYY"
                maxDate={dayjs(todayInMalaysia())}
                // The form keeps 'YYYY-MM-DD' text; the picker works with dayjs dates
                value={field.value ? dayjs(field.value) : null}
                onChange={(value) =>
                  field.onChange(value?.isValid() ? value.format('YYYY-MM-DD') : '')
                }
                slotProps={{
                  textField: {
                    size: 'small',
                    onBlur: field.onBlur,
                    error: Boolean(fieldState.error),
                    helperText: fieldState.error?.message,
                  },
                }}
              />
            )}
          />

          <Controller
            name="amount"
            control={control}
            render={({ field: { ref, ...field }, fieldState }) => (
              <TextField
                {...field}
                inputRef={ref}
                label="Amount"
                size="small"
                sx={{ maxWidth: 180 }}
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                slotProps={{
                  input: { startAdornment: <InputAdornment position="start">RM</InputAdornment> },
                  htmlInput: { inputMode: 'decimal' },
                }}
              />
            )}
          />
        </Stack>

        <Controller
          name="description"
          control={control}
          render={({ field: { ref, ...field }, fieldState }) => (
            <TextField
              {...field}
              inputRef={ref}
              label="Description"
              size="small"
              fullWidth
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Button type="submit" variant="outlined" disabled={loading} sx={{ alignSelf: 'flex-start' }}>
          Add expense
        </Button>
      </Stack>
    </Box>
  );
}