import { Outlet } from "react-router";
import ErrorPage from "../pages/ErrorPage"
    ;
// import { useAuth } from "../contexts/AuthContext";

import useIsAuthenticated from 'react-auth-kit/hooks/useIsAuthenticated'


const AuthProtectedRoute = () => {
    const isAuthenticated = useIsAuthenticated();

    if (!isAuthenticated) {
        return <ErrorPage />;
    }
    return <Outlet />;
};

export default AuthProtectedRoute;