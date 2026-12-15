import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApolloClient, useMutation } from '@apollo/client/react';
import { Alert, Button } from '@mui/material';
import { LogoutMutation } from '../auth/operations';
import { getErrorMessage } from '../claim-workflow/error-message';

// Rule 18: ends the login on the server, then forgets everything cached for this user.
export function LogoutButton() {
  const navigate = useNavigate();
  const client = useApolloClient();
  const [logout, { loading }] = useMutation(LogoutMutation);
  const [logoutError, setLogoutError] = useState<string>();

  async function logOut() {
    setLogoutError(undefined);
    try {
      await logout();
    } catch (error) {
      // The cookie is httpOnly, so only the server can remove it.
      // If this request failed, the user is still logged in: say so instead of pretending.
      setLogoutError(getErrorMessage(error));
      return;
    }
    // clearStore, not resetStore: resetStore would refetch the open queries while logged out
    await client.clearStore();
    navigate('/login', { replace: true });
  }

  return (
    <>
      {logoutError && <Alert severity="error">{logoutError}</Alert>}
      <Button variant="outlined" size="small" fullWidth disabled={loading} onClick={() => void logOut()}>
        Log out
      </Button>
    </>
  );
}