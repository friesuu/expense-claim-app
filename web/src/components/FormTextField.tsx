import { TextField, type TextFieldProps } from '@mui/material';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

type Props<TFields extends FieldValues> = Omit<
  TextFieldProps,
  'name' | 'defaultValue' | 'value' | 'onChange' | 'onBlur' | 'inputRef' | 'error'
> & {
  control: Control<TFields>;
  name: FieldPath<TFields>;
};

export function FormTextField<TFields extends FieldValues>({
  control,
  name,
  helperText,
  ...props
}: Props<TFields>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { ref, ...field }, fieldState }) => (
        <TextField
          {...props}
          {...field}
          inputRef={ref}
          error={fieldState.invalid}
          helperText={fieldState.error?.message ?? helperText}
        />
      )}
    />
  );
}