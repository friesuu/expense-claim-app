import { NavLink, Outlet, useMatch } from 'react-router';
import { Box, List, ListItemButton, Typography } from '@mui/material';
import { UseAsSelection } from './UseAsSelection';
import { ThemeModeSelection } from './ThemeModeSelection';

// Notion-style shell: sidebar on the left, the current page on the right.
export function Layout() {
  const isList = useMatch('/claims') !== null; // the list gets a wider page

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px 1fr' }, minHeight: '100vh' }}>
      <Box
        component="nav"
        aria-label="Main"
        sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, p: 1, bgcolor: 'var(--ec-bg-sidebar)', borderRight: '1px solid var(--ec-border)' }}
      >
        <Typography sx={{ fontWeight: 600, p: 1, mb: 1 }}>Expense Claims</Typography>
        <List disablePadding sx={{ display: 'grid', gap: '2px' }}>
          <ListItemButton component={NavLink} to="/claims" end>Claims</ListItemButton>
          <ListItemButton component={NavLink} to="/claims/new">New claim</ListItemButton>
        </List>
        <Box sx={{ mt: 'auto', p: 1, display: 'grid', gap: 1 }}>
          <ThemeModeSelection />
          <UseAsSelection />
          <Typography variant="caption" color="text.secondary">Practice app. "Use as" is not secure.</Typography>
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