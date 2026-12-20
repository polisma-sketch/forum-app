import { createContext, useContext, useState, useEffect } from 'react';
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateUser,
  initializeAdminUser,
} from '../store';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      // Initialize admin user on first launch
      await initializeAdminUser();
      
      const u = await getCurrentUser();
      setUser(u);
      setLoading(false);
    }
    init();
  }, []);

  const register = (username, password, displayName, avatar) =>
    registerUser(username, password, displayName, avatar);

  const login = (username, password) => loginUser(username, password);

  const logout = () => logoutUser();

  const setAvatar = (avatar) => {
    if (!user) return;
    updateUser(user.username, { avatar });
  };

  const refreshUser = async () => {
    const u = await getCurrentUser();
    setUser(u);
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, setAvatar, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
