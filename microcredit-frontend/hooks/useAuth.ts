import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

export const useAuth = (redirectTo: string = '/login') => {
  const { isAuthenticated } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  return isAuthenticated;
};

export const useRequireAuth = (requiredUserType?: string[], redirectTo: string = '/login') => {
  const { isAuthenticated, userType } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(redirectTo, { replace: true });
      return;
    }

    if (requiredUserType && !requiredUserType.includes(userType)) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, userType, requiredUserType, navigate, redirectTo]);

  return isAuthenticated && (!requiredUserType || requiredUserType.includes(userType));
};