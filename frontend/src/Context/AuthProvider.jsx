import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import api from "../api/axios";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .get("/auth/me")
      .then((res) => {
        if (!active) return;

        setUser(res.data.user);
        setAuthError("");
      })
      .catch((error) => {
        if (!active) return;

        if (error.response?.status === 401) {
          setUser(null);
          setAuthError("");
        } else {
          setAuthError("Unable to connect to SpendWise. Please try again.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const checkAuth = () => {
    setLoading(true);
    setAuthError("");
    setRetryCount((previous) => previous + 1);
  };

  const login = async (data) => {
    const res = await api.post("/auth/login", data);

    setUser(res.data.user);
    setAuthError("");

    return res.data;
  };

  const register = async (data) => {
    const res = await api.post("/auth/register", data);

    return res.data;
  };

  const logout = async () => {
    await api.post("/auth/logout");

    setUser(null);
    setAuthError("");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        checkAuth,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
