import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRole }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!profile) {
  return <div>Loading...</div>;
}

  if (allowedRole && profile?.role !== allowedRole) {
    
    return <Navigate to={profile?.role === 'lawyer' ? '/lawyer' : '/client'} replace />;
  }

  return children;
}
