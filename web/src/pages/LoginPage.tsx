import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApolloClient, useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { FormTextField } from '../components/FormTextField';
import { getErrorMessage } from '../claim-workflow/error-message';
import { LoginMutation } from '../auth/operations';
import { loginSchema, type LoginFields } from '../auth/validation';


// Rule 12: log in with email and password. The server sets the login cookie.
export function LoginPage() {
  const navigate = useNavigate();
  const client = useApolloClient();
  const [loginError, setLoginError] = useState<string>();
  const [login] = useMutation(LoginMutation);

  const form = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const isSubmitting = form.formState.isSubmitting;

  async function logIn(values: LoginFields) {
    setLoginError(undefined);
    try {
        await login({ variables: { input: values } });
        await client.clearStore();
        navigate('/claims', { replace: true });
    } catch (error) {
      setLoginError(getErrorMessage(error));
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper variant="outlined" sx={{ width: '100%', maxWidth: 400, p: 4 }}>
        <Box component="form" noValidate onSubmit={form.handleSubmit(logIn)}>
          <Stack spacing={2}>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
              Log in
            </Typography>

            {loginError && <Alert severity="error">{loginError}</Alert>}

            <FormTextField
              control={form.control}
              name="email"
              label="Email"
              type="email"
              autoComplete="username"
              autoFocus
              fullWidth
            />
            <FormTextField
              control={form.control}
              name="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              fullWidth
            />

            <Button type="submit" variant="contained" disabled={isSubmitting} fullWidth>
              {isSubmitting ? 'Logging in…' : 'Log in'}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}