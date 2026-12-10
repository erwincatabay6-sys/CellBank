import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

import {
  LayoutDashboard,
  Wrench,
  Users,
  UserCog,
  BarChart3,
  Shield,
  Settings,
  UserCircle,
  PanelLeftClose,
  PanelLeftOpen,
} from "../components/UiIcons.jsx";

import {
  hasAccess,
  normalizeRoles,
  isValidRoleCombination,
} from "../config/accessControl.js";

const navItems = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
    permission: "dashboard",
  },
  {
    label: "Repairs",
    icon: Wrench,
    path: "/repairs",
    permission: "repairs",
  },
  {
    label: "Customers",
    icon: Users,
    path: "/customers",
    permission: "customers",
  },
  {
    label: "Technicians",
    icon: UserCog,
    path: "/technicians",
    permission: "technicians",
  },
  {
    label: "Reports",
    icon: BarChart3,
    path: "/reports",
    permission: "reports",
  },
  {
    label: "Administration",
    icon: Shield,
    path: "/administration",
    permission: "administration",
  },
];

function Sidebar({ collapsed, onToggle, currentRoles, currentUserName, drawer, onNavigate, children }) {
  const navigate = useNavigate();

  const location = useLocation();

  const { user } = useAuth();

  // -----------------------------
  // NORMALIZED ROLES
  // -----------------------------

  const normalizedRoles = normalizeRoles(currentRoles);

  const validRoleCombination = isValidRoleCombination(normalizedRoles);

  // -----------------------------
  // VISIBLE NAVIGATION
  // -----------------------------

  const visibleNavItems = navItems.filter((item) =>
    hasAccess(currentRoles, item.permission),
  );

  // -----------------------------
  // ACTIVE ROUTE
  // -----------------------------

  function isActivePath(path) {
    if (location.pathname === path) {
      return true;
    }

    return location.pathname.startsWith(`${path}/`);
  }

  function selectDestination(path) {
    onNavigate?.();
    navigate(path, { viewTransition: true });
  }

  // -----------------------------
  // DISPLAYED USER INFORMATION
  // -----------------------------

  const displayUserName = currentUserName || "Unknown User";

  let currentRoleLabel = "No Role";

  if (validRoleCombination) {
    if (normalizedRoles.includes("ADMIN")) {
      currentRoleLabel = "Administrator";
    } else if (
      normalizedRoles.includes("TECHNICIAN") &&
      normalizedRoles.includes("FRONT_DESK")
    ) {
      currentRoleLabel = "Technician / Front Desk";
    } else if (normalizedRoles.includes("TECHNICIAN")) {
      currentRoleLabel = "Technician";
    } else if (normalizedRoles.includes("FRONT_DESK")) {
      currentRoleLabel = "Front Desk";
    }
  }

  return (
    <aside className={drawer ? "staff-drawer-sidebar" : `sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* =========================
                SIDEBAR TOGGLE
            ========================== */}
      {!drawer && <div className="sidebar-top">
        <ThemeToggle sidebar />
      </div>}

      {/* =========================
                NAVIGATION
            ========================== */}
      <nav className="sidebar-nav" aria-label="Staff destinations">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              className={`nav-item ${isActivePath(item.path) ? "active" : ""}`}
              type="button"
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={isActivePath(item.path) ? "page" : undefined}
              onClick={() => selectDestination(item.path)}
            >
              <Icon size={20} />

              <span className="sidebar-label" aria-hidden="true">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {!drawer && <div className="sidebar-utilities">
        <button
          className="sidebar-toggle"
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
        >
          {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
      </div>}

      {/* =========================
                USER PROFILE
            ========================== */}
      <div className="sidebar-profile">
        {user?.profileImageUrl ? (
          <img
            className="sidebar-profile-image"
            src={user.profileImageUrl}
            alt=""
            width={34}
            height={34}
          />
        ) : (
          <UserCircle className="profile-icon" size={34} />
        )}

        <div className="profile-details" aria-hidden={collapsed || undefined}>
          <strong>{displayUserName}</strong>
          <span>{currentRoleLabel}</span>
        </div>
      </div>

      {hasAccess(currentRoles, "accountSettings") && (
        <nav className="profile-shortcuts" aria-label="Account destinations">
          <button className="nav-item" type="button" aria-label="Profile" title={collapsed ? "Profile" : undefined}
            aria-current={location.pathname === "/account" && location.hash === "#profile" ? "page" : undefined}
            onClick={() => selectDestination("/account#profile")}>
            <UserCircle size={19} />
            <span className="sidebar-label" aria-hidden="true">Profile</span>
          </button>
          <button className="nav-item" type="button" aria-label="Account Settings" title={collapsed ? "Settings" : undefined}
            aria-current={location.pathname === "/account" && !location.hash ? "page" : undefined}
            onClick={() => selectDestination("/account")}>
            <Settings size={19} />
            <span className="sidebar-label" aria-hidden="true">Settings</span>
          </button>
        </nav>
      )}

      {drawer && (
        <div className="staff-drawer-actions">
          {children}
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
