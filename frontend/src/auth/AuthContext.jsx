import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("token"));

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api.get("/auth/me").then((r) => setUser(r.data)).catch(() => localStorage.removeItem("token")).finally(() => setLoading(false));
  }, []);

  const finish = ({ data }) => {
    localStorage.setItem("token", data.access_token);
    setUser(data.user);
  };
  const login = (email, password) => api.post("/auth/login", { email, password }).then(finish);
  const register = (full_name, email, password) => api.post("/auth/register", { full_name, email, password }).then(finish);
  const refresh = () => api.get("/auth/me").then((r) => setUser(r.data));
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</Ctx.Provider>;
}
