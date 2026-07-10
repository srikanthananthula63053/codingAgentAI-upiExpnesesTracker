import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '../components/layout/app-shell'
import { DashboardPage } from '../pages/dashboard-page'
import { ExpensesPage } from '../pages/expenses-page'
import { LoginPage } from '../pages/login-page'
import { RegisterPage } from '../pages/register-page'

export const appRouter = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <Navigate to="/login" replace />,
      },
      {
        path: '/dashboard',
        element: <DashboardPage />,
      },
      {
        path: '/expenses',
        element: <ExpensesPage />,
      },
    ],
  },
])
