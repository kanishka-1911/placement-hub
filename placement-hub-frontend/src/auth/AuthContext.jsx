import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [role, setRole] = useState(
    () => localStorage.getItem("role")
  );

  const [email, setEmail] = useState(
    () => localStorage.getItem("email")
  );

  function login(authData) {
    localStorage.setItem("token", authData.token);
    localStorage.setItem("role", authData.role);
    localStorage.setItem("email", authData.email);

    setToken(authData.token);
    setRole(authData.role);
    setEmail(authData.email);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");

    setToken(null);
    setRole(null);
    setEmail(null);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        role,
        email,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}