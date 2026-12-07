import { createContext, useContext, useEffect, useState } from 'react';
import { clearAuthToken, getAuthToken, setAuthToken } from '../services/api';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const token = getAuthToken();
      if (!token) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const res = await authService.getProfile();
        if (active) {
          setUser(res.user);
          setIsAuthenticated(true);
        }
      } catch {
        clearAuthToken();
        if (active) {
          setUser(null);
          setIsAuthenticated(false);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password, rememberMe = true }) => {
    const res = await authService.login({ email, password });
    setAuthToken(res.token, rememberMe);
    setUser(res.user);
    setIsAuthenticated(true);
    return res.user;
  };

  const register = async ({ name, email, password, user_mode }) => {
    const res = await authService.register({ name, email, password, user_mode });
    setAuthToken(res.token, true);
    setUser(res.user);
    setIsAuthenticated(true);
    return res.user;
  };

  const logout = () => {
    clearAuthToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateProfile = async (patch) => {
    const res = await authService.updateProfile(patch);
    setUser(res.user);
    return res.user;
  };

  const updateMode = async (userMode) => {
    const res = await authService.updateMode(userMode);
    setUser(res.user);
    return res.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        updateMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}
