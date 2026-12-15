import { Navigate, Outlet } from 'react-router';
import { Box, CircularProgress } from '@mui/material';
import { useCurrentUser } from './useCurrentUser';

// Rule 21 on the screen: logged-out users go to the login page.
// This only changes what they see; the server is what blocks the requests.
export function RequireLogin() {
  const { currentUser, loading } = useCurrentUser();

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress aria-label="Checking your login" />
      </Box>
    );
  }
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Outlet />;
}