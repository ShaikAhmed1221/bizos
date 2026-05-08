import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("bizos_token"));
  const [owner, setOwner] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bizos_owner"));
    } catch {
      return null;
    }
  });

  const login = useCallback((token, ownerData) => {
    localStorage.setItem("bizos_token", token);
    localStorage.setItem("bizos_owner", JSON.stringify(ownerData));
    setToken(token);
    setOwner(ownerData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("bizos_token");
    localStorage.removeItem("bizos_owner");
    setToken(null);
    setOwner(null);
  }, []);

  const isExpired = useCallback(() => {
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, owner, login, logout, isExpired }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
