import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from './components/Layout';
import { ClaimListPage } from './pages/ClaimListPage';
import { ClaimDetailsPage } from './pages/ClaimDetailsPage';

// Which page goes with which address. Every page sits inside the Layout.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Navigate to="/claims" replace /> },
      { path: '/claims', element: <ClaimListPage /> },
      { path: '/claims/:claimId', element: <ClaimDetailsPage /> },
    ],
  },
]);