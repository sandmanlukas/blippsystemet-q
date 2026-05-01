import { createBrowserRouter } from 'react-router'

import AuthProtectedRoute from './AuthProtectedRoute';
import Providers from '@/Providers';

import LoginForm from '@/components/Forms/LoginForm';

import Home from '@/pages/Home';
import ErrorPage from '@/pages/ErrorPage';
import ToolsPage from '@/pages/ToolsPage';
import UsersPage from '@/pages/UsersPage';
import TeamsPage from '@/pages/TeamsPage';
import QRCodesPage from '@/pages/QRCodesPage';
import TeamInventoryPage from '@/pages/TeamInventoryPage';
import StatisticsPage from '@/pages/StatisticsPage';
import AdminPage from '@/pages/AdminPage';
import WishesPage from '@/pages/WishesPage';

const router = createBrowserRouter([
    {
        path: '/',
        element: <Providers />,
        children: [
            {
                path: '/',
                element: <Home />,
            },
            {
                path: '/login',
                element: <LoginForm />,
            },
            {
                path: '/',
                element: <AuthProtectedRoute />,
                children: [
                    {
                        path: '/tools',
                        element: <ToolsPage />,
                    },
                    {
                        path: '/users',
                        element: <UsersPage />,
                    },
                    {
                        path: '/teams',
                        element: <TeamsPage />,
                    },
                    {
                        path: '/qr-codes',
                        element: <QRCodesPage />,
                    },
                    {
                        path: '/statistics',
                        element: <StatisticsPage />
                    },
                    {
                        path: '/team-inventory',
                        element: <TeamInventoryPage />,
                    },
                    {
                        path: '/wishes',
                        element: <WishesPage />,
                    },
                    {
                        path: '/admin',
                        element: <AdminPage />,
                    }
                ],
            },
        ],
    },
    {
        path: "*",
        element: <ErrorPage />,
    },
]);

export default router;