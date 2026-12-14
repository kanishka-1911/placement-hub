import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const EMPTY_SESSION = {
  token: null,
  role: null,
  email: null,
};

function clearStoredSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("email");
}

function readStoredSession() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const email = localStorage.getItem("email");

  if (!token || !["STUDENT", "ADMIN"].includes(role) || !email) {
    clearStoredSession();
    return EMPTY_SESSION;
  }

  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) throw new Error("Invalid JWT");

    const normalizedPayload = payloadPart
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(payloadPart.length / 4) * 4, "=");
    const payload = JSON.parse(atob(normalizedPayload));

    if (typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) {
      clearStoredSession();
      return EMPTY_SESSION;
    }

    return { token, role, email };
  } catch {
    clearStoredSession();
    return EMPTY_SESSION;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);

  function login(authData) {
    localStorage.setItem("token", authData.token);
    localStorage.setItem("role", authData.role);
    localStorage.setItem("email", authData.email);

    setSession({
      token: authData.token,
      role: authData.role,
      email: authData.email,
    });
  }

  function logout() {
    clearStoredSession();
    setSession(EMPTY_SESSION);
  }

  useEffect(() => {
    function handleSessionExpired() {
      clearStoredSession();
      setSession(EMPTY_SESSION);
    }

    window.addEventListener("auth:session-expired", handleSessionExpired);
    return () =>
      window.removeEventListener("auth:session-expired", handleSessionExpired);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...session,
        isAuthenticated: Boolean(session.token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// The provider and its hook intentionally share this context module.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}