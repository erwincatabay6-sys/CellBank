import { Moon as LegacyMoon, Sun as LegacySun } from "lucide-react";
import { Moon, Sun } from "./UiIcons.jsx";
import { useTheme } from "../features/theme/ThemeContext.jsx";

export default function ThemeToggle({ drawer = false, legacy = false, sidebar = false }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  if (!drawer && !legacy) {
    return (
      <button className="icon-button theme-toggle theme-choice" type="button"
        aria-label={label} title={label} onClick={toggleTheme}>
        <span className={theme === "light" ? "selected" : ""}>
          <Sun size={16} />
          {sidebar && <span className="sidebar-label" aria-hidden="true">Light</span>}
        </span>
        <span className={theme === "dark" ? "selected" : ""}>
          <Moon size={16} />
          {sidebar && <span className="sidebar-label" aria-hidden="true">Dark</span>}
        </span>
      </button>
    );
  }

  if (drawer) {
    return (
      <button className="nav-item staff-drawer-theme" type="button"
        role="switch" aria-checked={theme === "dark"} onClick={toggleTheme}>
        <Moon size={20} aria-hidden="true" />
        Dark mode
        <span className="staff-drawer-switch" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      className="icon-button theme-toggle"
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      {theme === "dark" ? (
        <LegacySun size={20} aria-hidden="true" />
      ) : (
        <LegacyMoon size={20} aria-hidden="true" />
      )}
    </button>
  );
}
