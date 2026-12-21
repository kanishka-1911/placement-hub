import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../api/client";

const AuthContext = createContext(null);

const EMPTY_SESSION = {
  token: null,
  role: null,
  email: null,
  name: null,
};

function clearStoredSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("email");
  localStorage.removeItem("name");
}

function readStoredSession() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const email = localStorage.getItem("email");
  const name = localStorage.getItem("name");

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

    return { token, role, email, name };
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
    localStorage.setItem("name", authData.name);

    setSession({
      token: authData.token,
      role: authData.role,
      email: authData.email,
      name: authData.name,
    });
  }

  const updateName = useCallback((name) => {
    const displayName = name?.trim();
    if (!displayName) return;

    localStorage.setItem("name", displayName);
    setSession((current) => ({
      ...current,
      name: displayName,
    }));
  }, []);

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

  useEffect(() => {
    if (
      !session.token ||
      session.role !== "STUDENT" ||
      !session.email
    ) {
      return;
    }

    let active = true;

    api
      .get("/student/profile")
      .then((response) => {
        if (!active) return;

        const profileName = response.data?.fullName?.trim();
        updateName(profileName || session.email.split("@")[0]);
      })
      .catch((error) => {
        if (!active || error.response?.status !== 500) return;

        updateName(session.email.split("@")[0]);
      });

    return () => {
      active = false;
    };
  }, [session.email, session.role, session.token, updateName]);

  return (
    <AuthContext.Provider
      value={{
        ...session,
        name:
          session.name ||
          (session.email ? session.email.split("@")[0] : null),
        isAuthenticated: Boolean(session.token),
        login,
        logout,
        updateName,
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