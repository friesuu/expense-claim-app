import { Outlet, Link as RouterLink } from 'react-router';
import { AppBar, Box, Container, Toolbar, Typography } from '@mui/material';
import { UseAsSelection } from './UseAsSelection';

// The top bar on every page, with the current page underneath.
export function Layout() {
  return (
    <>
      <AppBar position="static">
        <Toolbar sx={{ gap: 2 }}>
          <Typography
            variant="h6"
            component={RouterLink}
            to="/claims"
            sx={{ color: 'inherit', textDecoration: 'none', flexGrow: 1 }}
          >
            Expense Claims
          </Typography>
          <UseAsSelection />
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 3 }}>
        <Outlet />
      </Container>
      <Box component="footer" sx={{ py: 2, textAlign: 'center', color: 'text.secondary', fontSize: 12 }}>
        Practice app. "Use as" is not secure.
      </Box>
    </>
  );
}