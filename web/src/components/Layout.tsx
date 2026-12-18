import { Box, List, ListItemButton, Typography } from '@mui/material';
import { NavLink, Outlet, useMatch } from 'react-router';
import { useCurrentUser } from '../auth/useCurrentUser';
import { LogoutButton } from './LogoutButton';
import { ThemeModeSelection } from './ThemeModeSelection';
import { WaitingDecisionsCount } from './WaitingDecisionsCount';

// Notion-style shell: sidebar on the left, the current page on the right.
export function Layout() {
  const isList = useMatch('/claims') !== null; // the list gets a wider page
  const { currentUser } = useCurrentUser();

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px 1fr' }, minHeight: '100vh' }}>
      <Box
        component="nav"
        aria-label="Main"
        sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, p: 1, bgcolor: 'var(--ec-bg-sidebar)', borderRight: '1px solid var(--ec-border)', position: { md: 'sticky' }, top: 0, height: { md: '100vh'}, overflowY: { md: 'auto' }}}
      >
        <Typography sx={{ fontWeight: 600, p: 1, mb: 1 }}>Expense Claims</Typography>
        <List disablePadding sx={{ display: 'grid', gap: '2px' }}>
          <ListItemButton component={NavLink} to="/claims" end>Claims</ListItemButton>
          <ListItemButton component={NavLink} to="/claims/new">New claim</ListItemButton>
          {currentUser?.role === 'MANAGER' && (
            <ListItemButton component={NavLink} to="/reports">Monthly report</ListItemButton>
          )}
          <WaitingDecisionsCount/>
        </List>
        <Box sx={{ mt: 'auto', p: 1, display: 'grid', gap: 1 }}>
          <ThemeModeSelection />
          {currentUser && (
            <Typography variant="body2" color="text.secondary">
              Logged in as {currentUser.name} ({currentUser.role === 'MANAGER' ? 'Manager' : 'Staff'})
            </Typography>
          )}
          <LogoutButton />
        </Box>
      </Box>

      <Box component="main" sx={{ minWidth: 0 }}>
        <Box sx={{ maxWidth: isList ? 1200 : 900, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 4, md: 8 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}