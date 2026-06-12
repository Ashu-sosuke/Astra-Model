import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ service, children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="dash-loader-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#090D16', color: '#94A3B8' }}>
        <div className="dash-loader">Restoring session...</div>
      </div>
    );
  }

  if (!isAuthenticated(service)) {
    return <Navigate to={`/${service}/login`} replace />;
  }

  return children;
}

