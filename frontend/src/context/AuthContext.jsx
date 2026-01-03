import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ----------------------------------
  // CHECK TOKEN ON APP LOAD
  // ----------------------------------
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => {
        // backend returns { success, user }
        setUser(res.data.data);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // ----------------------------------
  // LOGIN
  // ----------------------------------
  const login = async (email, password, tenantSubdomain) => {
    const payload = {
      email,
      password
    };

    // send tenantSubdomain ONLY if provided
    if (tenantSubdomain) {
      payload.tenantSubdomain = tenantSubdomain;
    }

    const response = await api.post("/auth/login", payload);

    const { token, user } = response.data.data;

    localStorage.setItem("token", token);
    setUser(user);

    // 🔥 RETURN USER FOR ROLE-BASED REDIRECT
    return user;
  };

  // ----------------------------------
  // LOGOUT
  // ----------------------------------
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

// ----------------------------------
// CUSTOM HOOK
// ----------------------------------
export const useAuth = () => useContext(AuthContext);
