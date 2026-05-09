import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ service, children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated(service)) {
    return <Navigate to={`/${service}/login`} replace />;
  }

  return children;
}
