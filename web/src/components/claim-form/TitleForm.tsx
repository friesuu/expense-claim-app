import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Stack, TextField } from '@mui/material';

// Rule 2: a draft may have no title; if there is one, it's at most 200 characters.
const titleSchema = z.object({
  title: z.string().trim().max(200, 'The title must be 200 characters or fewer.'),
});

type TitleFormProps = {
  defaultTitle: string;
  submitLabel: string;
  saving: boolean;
  disabled?: boolean;
  // Called with the cleaned title: null when left blank
  onSave: (title: string | null) => void;
};

export function TitleForm({ defaultTitle, submitLabel, saving, disabled, onSave }: TitleFormProps) {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(titleSchema),
    defaultValues: { title: defaultTitle },
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit((values) => onSave(values.title === '' ? null : values.title))}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Controller
          name="title"
          control={control}
          render={({ field: { ref, ...field }, fieldState }) => (
            <TextField
              {...field}
              inputRef={ref}
              variant="standard"
              placeholder="Untitled claim"
              fullWidth
              disabled={disabled}
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message ?? 'Optional while the claim is a draft'}
              slotProps={{
                input: {
                  disableUnderline: true,
                  sx: { fontSize: 32, lineHeight: '40px', fontWeight: 700, letterSpacing: '-0.01em' },
                },
                htmlInput: { 'aria-label': 'Claim title' },
              }}
            />
          )}
        />
        <Button type="submit" variant="contained" disabled={saving || disabled}>
          {submitLabel}
        </Button>
      </Stack>
    </Box>
  );
}