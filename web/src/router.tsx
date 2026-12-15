import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from './components/Layout';
import { ClaimListPage } from './pages/ClaimListPage';
import { ClaimDetailsPage } from './pages/ClaimDetailsPage';
import { ClaimFormPage } from './pages/ClaimFormPage';
import { LoginPage } from './pages/LoginPage';

// Which page goes with which address. Every page sits inside the Layout.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Navigate to="/claims" replace /> },
      { path: '/claims', element: <ClaimListPage /> },
      { path: '/claims/new', element: <ClaimFormPage /> },
      { path: '/claims/:claimId', element: <ClaimDetailsPage /> },
      { path: '/claims/:claimId/edit', element: <ClaimFormPage /> },
      { path: '/claims/new', element: <ClaimFormPage /> },
    ],
  },
  { path: '/login', element: <LoginPage/> },
]);