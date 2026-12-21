
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  UserRound,
  ArrowUpRight,
  Shield,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import BrandLogo from "./BrandLogo";

const studentNavigation = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Find jobs", path: "/jobs", icon: BriefcaseBusiness },
  { label: "My applications", path: "/applications", icon: FileText },
  { label: "My profile", path: "/profile", icon: UserRound },
];

function Sidebar() {
  const { name, role } = useAuth();
  const homePath = role === "ADMIN" ? "/admin" : "/dashboard";
  const accountPath = role === "ADMIN" ? "/admin" : "/profile";
  const navigation =
    role === "ADMIN"
      ? [{ label: "Admin overview", path: "/admin", icon: Shield }]
      : studentNavigation;
  const initials = name?.slice(0, 2).toUpperCase() || "PH";

  return (
    <aside className="sidebar">
      <NavLink to={homePath} className="brand">
        <BrandLogo className="brand-mark" />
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

        <NavLink
          to={accountPath}
          className="user-mini"
          aria-label={
            role === "ADMIN"
              ? "Open admin workspace"
              : "Open my profile"
          }
        >
          <div className="avatar">{initials}</div>
          <div className="user-details">
            <strong>{name}</strong>
            <span>{role === "ADMIN" ? "Administrator" : "Student account"}</span>
          </div>
          <ArrowUpRight size={16} />
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
