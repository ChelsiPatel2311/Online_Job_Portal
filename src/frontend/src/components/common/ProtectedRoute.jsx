import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const ProtectedRoute = ({ element, allowedRoles }) => {
  const { isAuthenticated, userRole, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', minHeight: '100vh',
      }}>
        <div className="loader" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect staff to staff-login, users to home
    const staffRoles = ['admin', 'recruiter', 'coordinator'];
    return <Navigate to={staffRoles.includes(userRole) ? '/staff-login' : '/'} replace />;
  }

  return element;
};

export default ProtectedRoute;
