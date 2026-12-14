import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();
  const homePath = role === "ADMIN" ? "/admin" : "/dashboard";

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!role || (allowedRoles && !allowedRoles.includes(role))) {
    return <Navigate to={homePath} replace />;
  }

  return children;
}

export default ProtectedRoute;