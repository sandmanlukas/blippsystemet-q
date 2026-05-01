import { Navigate } from 'react-router';
import NavBar from './NavBar';
import useIsAuthenticated from 'react-auth-kit/hooks/useIsAuthenticated';

const ProtectedPage = () => {
    const isAuthenticated = useIsAuthenticated();

    if (!isAuthenticated) {
        return <Navigate to='/login' replace />;
    }

    return <NavBar />;
};

export default ProtectedPage;
