import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, TOKEN_KEY } from './api.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load: if there's a saved token, ask the server who we are
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api('/auth/me')
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const updateProfile = async (profile) => {
    const updatedUser = await api('/auth/me', { method: 'PUT', body: profile });
    setUser(updatedUser);
    return updatedUser;
  };

  const deleteAccount = async () => {
    await api('/auth/me', { method: 'DELETE' });
    logout();
  };

  return <AuthCtx.Provider value={{ user, loading, login, register, logout, updateProfile, deleteAccount }}>{children}</AuthCtx.Provider>;
}
