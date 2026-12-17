import { createBrowserRouter, Navigate } from 'react-router';
import { RequireLogin } from './auth/RequireLogin';
import { Layout } from './components/Layout';
import { ClaimListPage } from './pages/ClaimListPage';
import { ClaimDetailsPage } from './pages/ClaimDetailsPage';
import { ClaimFormPage } from './pages/ClaimFormPage';
import { LoginPage } from './pages/LoginPage';
import { ReportPage } from './pages/ReportPage';

// Which page goes with which address. Every page except login needs a login and sits inside the Layout.
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireLogin />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <Navigate to="/claims" replace /> },
          { path: '/claims', element: <ClaimListPage /> },
          { path: '/claims/new', element: <ClaimFormPage /> },
          { path: '/claims/:claimId', element: <ClaimDetailsPage /> },
          { path: '/claims/:claimId/edit', element: <ClaimFormPage /> },
          { path: '/reports', element: <ReportPage /> },
        ],
      },
    ],
  },
]);