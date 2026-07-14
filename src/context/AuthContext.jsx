// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, registerUser } from "../api/auth";

const AuthContext = createContext(null);

const TOKEN_KEY = "cpbattle_token";
const USER_KEY = "cpbattle_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  async function login(username, password) {
    setLoading(true);
    try {
      const { token: newToken, user: newUser } = await loginUser(username, password);
      setToken(newToken);
      setUser(newUser);
      return { token: newToken, user: newUser };
    } finally {
      setLoading(false);
    }
  }

  async function register(handle, password) {
    setLoading(true);
    try {
      const { token: newToken, user: newUser } = await registerUser(handle, password);
      setToken(newToken);
      setUser(newUser);
      return { token: newToken, user: newUser };
    } finally {
      setLoading(false);
    }
  }

  const updateUser = (newUser) => {
    setUser(newUser);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  };

  function logout() {
    setToken(null);
    setUser(null);
  }

  const value = {
    user,
    token,
    loading,
    updateUser,
    isAuthenticated: Boolean(token),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}