
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

const navigation = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Find jobs", path: "/jobs", icon: BriefcaseBusiness },
  { label: "My applications", path: "/applications", icon: FileText },
  { label: "My profile", path: "/profile", icon: UserRound },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/dashboard" className="brand">
        <span className="brand-mark">p.</span>
        <span>
          placement<span className="brand-light">hub</span>
        </span>
      </NavLink>

      <div className="nav-label">WORKSPACE</div>

      <nav className="navigation">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <span className="help-dot" />
          <div>
            <strong>Placement season</strong>
            <p>Keep your profile up to date.</p>
          </div>
        </div>

        <div className="user-mini">
          <div className="avatar">KM</div>
          <div className="user-details">
            <strong>Kanishka M</strong>
            <span>Student account</span>
          </div>
          <ArrowUpRight size={16} />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
