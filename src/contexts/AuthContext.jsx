import { createContext, useContext, useState, useEffect } from 'react';
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  onAuthChange,
} from '../store';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getCurrentUser());
    setLoading(false);
    const unsubscribe = onAuthChange((u) => {
      setUser(u);
    });
    return unsubscribe;
  }, []);

  const register = (email, password, displayName) =>
    registerUser(email, password, displayName);

  const login = (email, password) => loginUser(email, password);

  const logout = () => logoutUser();

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
