import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMe } from "../api/auth.js";
import { setSessionExpiredHandler } from "../api/axios.js";

const AuthContext = createContext(null);

function readUser() {
  try {
    return localStorage.getItem("token") ? JSON.parse(localStorage.getItem("user")) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(readUser);
  // A saved session is checked with the server before protected pages open.
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem("token")));
  const [expired, setExpired] = useState(false);

  const saveUser = useCallback((next) => {
    localStorage.setItem("user", JSON.stringify(next));
    setUser(next);
  }, []);

  const login = useCallback(({ token, user }) => {
    localStorage.setItem("token", token);
    saveUser(user);
    setExpired(false);
  }, [saveUser]);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setExpired(false);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      logout();
      setExpired(true);
      navigate("/login", { replace: true });
    });
  }, [logout, navigate]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    getMe()
      // Skip the reply if the user logged out or switched account meanwhile.
      .then((me) => { if (localStorage.getItem("token") === token) saveUser(me); })
      // An expired session is handled above. Offline: keep the saved user, pages show the error.
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [saveUser]);

  return (
    <AuthContext.Provider value={{ user, checking, expired, login, logout, saveUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
