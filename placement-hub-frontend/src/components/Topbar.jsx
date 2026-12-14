
import { useNavigate } from "react-router-dom";
import { Bell, LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

function Topbar({ currentPage }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="topbar">
      <div className="breadcrumb">
        Workspace <span>/</span> {currentPage}
      </div>

      <div className="topbar-right">
        <span className="season-label">
          <span className="status-dot" />
          Placement season 2026–27
        </span>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>
        <button
          className="icon-button"
          aria-label="Sign out"
          onClick={handleLogout}
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
