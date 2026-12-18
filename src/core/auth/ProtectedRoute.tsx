import { Navigate, Outlet } from 'react-router-dom';
import { USER_ROLE } from './types';
import { isJwtExpired } from './jwt';
import { clearAuthStorage } from './useAuth';

interface ProtectedRouteProps {
    redirectPath?: string;
    forbiddenPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    redirectPath = '/login',
    forbiddenPath = '/'
}) => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || token.trim() === '') {
        if (token) {
            clearAuthStorage();
        }
        return <Navigate to={redirectPath} replace />;
    }

    if (token.length < 10) {
        clearAuthStorage();
        return <Navigate to={redirectPath} replace />;
    }

    // If token is a JWT and expired, force login
    if (isJwtExpired(token)) {
        clearAuthStorage();
        return <Navigate to={redirectPath} replace />;
    }

    // Only admin role can access admin routes
    if (role !== USER_ROLE.admin) {
        return <Navigate to={forbiddenPath} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;