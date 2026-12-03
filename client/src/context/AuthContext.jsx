import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";
import React from "react";

const TOKEN_KEY = "sizefit-token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  const restoreSession = useCallback(async () => {
    setLoading(true);
    setSessionError("");
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest("/auth/me", { token });
      setUser(data.user);
    } catch (error) {
      if (error.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      } else {
        setSessionError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const authenticate = useCallback(async (endpoint, credentials) => {
    const data = await apiRequest(`/auth/${endpoint}`, {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    setSessionError("");
    setUser(data.user);
  }, []);

  const login = useCallback(
    (email, password) => authenticate("login", { email, password }),
    [authenticate],
  );
  const register = useCallback(
    (name, email, password) => authenticate("register", { name, email, password }),
    [authenticate],
  );
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);
  const updateProfile = useCallback(async (profile) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) throw new Error("Please log in to update your profile");
    const data = await apiRequest("/users/me", {
      method: "PATCH",
      token,
      body: JSON.stringify(profile),
    });
    setUser(data.user);
    return data.user;
  }, []);
  const getRecommendations = useCallback(async (category) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) throw new Error("Please log in to get size recommendations");
    return apiRequest(`/recommendations?category=${encodeURIComponent(category)}`, { token });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        restoreSession,
        login,
        register,
        logout,
        updateProfile,
        getRecommendations,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
