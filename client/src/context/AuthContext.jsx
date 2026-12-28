// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('vc_token'));
  const [loading, setLoading] = useState(true);

  const persistAuth = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    if (nextToken && nextUser) {
      localStorage.setItem('vc_token', nextToken);
      localStorage.setItem('vc_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('vc_token');
      localStorage.removeItem('vc_user');
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const storedToken = localStorage.getItem('vc_token');
    if (!storedToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      persistAuth(storedToken, data.user);
      return data.user;
    } catch {
      persistAuth(null, null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [persistAuth]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persistAuth(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    persistAuth(data.token, data.user);
    return data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    persistAuth(token, data.user);
    return data.user;
  };

  const logout = () => {
    persistAuth(null, null);
  };

  const getDashboardRoute = (role = user?.role) => {
    if (role === 'supplier') return '/supplier/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/buyer/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        updateProfile,
        refreshMe,
        getDashboardRoute,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
