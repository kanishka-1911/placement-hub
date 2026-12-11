
import { Bell } from "lucide-react";

function Topbar({ currentPage }) {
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
      </div>
    </header>
  );
}

export default Topbar;
