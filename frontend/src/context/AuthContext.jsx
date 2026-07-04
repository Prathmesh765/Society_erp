import { createContext, useContext, useEffect, useState } from "react";
import { login as apiLogin, fetchMe } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token");
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await apiLogin(email, password);
    localStorage.setItem("token", data.access_token);
    const me = await fetchMe();
    setUser(me);
    return me;
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  const value = {
    user,
    loading,
    login,
    logout,
    isAdmin: user?.role === "admin",
    isSocietyHead: user?.role === "society_head",
    isResident: user?.role === "resident",
    canManage: user?.role === "admin" || user?.role === "society_head",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
