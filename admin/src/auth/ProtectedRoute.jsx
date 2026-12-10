import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { UNAUTHORIZED_EVENT, clearSession, isAuthenticated } from './authStore';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const [authed, setAuthed] = useState(() => isAuthenticated());

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, [location.pathname]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
      setAuthed(false);
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  if (!authed) {
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  }

  return children;
}
