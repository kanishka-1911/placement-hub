import { Routes, Route, Navigate } from "react-router-dom";

import { useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Login from "./pages/Login";
import Register from "./pages/Register";

function HomeRedirect() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={role === "ADMIN" ? "/admin" : "/dashboard"} replace />;
}

function GuestRoute({ children }) {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated) {
    return (
      <Navigate
        to={role === "ADMIN" ? "/admin" : "/dashboard"}
        replace
      />
    );
  }

  return children;
}

function AdminWorkspace() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <Topbar currentPage="Admin workspace" />
        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">ADMINISTRATION</p>
              <h1>Admin workspace</h1>
              <p className="subtitle">
                Your administrator access is active. Application management
                tools will appear here.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["STUDENT"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs"
        element={
          <ProtectedRoute allowedRoles={["STUDENT"]}>
            <Jobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <ProtectedRoute allowedRoles={["STUDENT"]}>
            <div className="app-shell">
              <Sidebar />
              <main className="main-panel">
                <Topbar currentPage="My applications" />
                <div className="page-content">
                  <h1>My Applications</h1>
                </div>
              </main>
            </div>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={["STUDENT"]}>
            <div className="app-shell">
              <Sidebar />
              <main className="main-panel">
                <Topbar currentPage="My profile" />
                <div className="page-content">
                  <h1>My Profile</h1>
                </div>
              </main>
            </div>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminWorkspace />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;