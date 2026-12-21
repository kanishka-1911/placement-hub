
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

function Topbar({ currentPage }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [logoutConfirmationOpen, setLogoutConfirmationOpen] = useState(false);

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
          onClick={() => setLogoutConfirmationOpen(true)}
        >
          <LogOut size={18} />
        </button>
      </div>

      {logoutConfirmationOpen && (
        <div
          className="logout-confirm-overlay"
          role="presentation"
          onClick={() => setLogoutConfirmationOpen(false)}
        >
          <section
            className="logout-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="logout-confirm-title">Log out of your account?</h2>
            <p>Do you want to log out of your account?</p>
            <div className="logout-confirm-actions">
              <button
                type="button"
                className="profile-button profile-button-secondary"
                onClick={() => setLogoutConfirmationOpen(false)}
              >
                No
              </button>
              <button
                type="button"
                className="profile-button"
                onClick={handleLogout}
              >
                Yes
              </button>
            </div>
          </section>
        </div>
      )}
    </header>
  );
}

export default Topbar;
