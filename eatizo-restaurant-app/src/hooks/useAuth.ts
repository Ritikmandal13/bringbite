import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginRestaurant, logout, restoreSession } from '../store/slices/authSlice';

/**
 * useAuth - Auth state + actions
 *
 * Usage:
 *   const { restaurant, isLoggedIn, login, logout, loading } = useAuth();
 */
export function useAuth() {
  const dispatch = useAppDispatch();
  const { restaurant, token, loading, error } = useAppSelector(s => s.auth);

  const login = useCallback(
    (email: string, password: string) =>
      dispatch(loginRestaurant({ email, password })),
    [dispatch]
  );

  const logoutUser = useCallback(() => dispatch(logout()), [dispatch]);

  const restoreAuth = useCallback(() => dispatch(restoreSession()), [dispatch]);

  return {
    restaurant,
    token,
    isLoggedIn: !!token,
    loading,
    error,
    login,
    logout: logoutUser,
    restoreAuth,
  };
}
