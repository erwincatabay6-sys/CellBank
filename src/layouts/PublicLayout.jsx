import { Link } from "react-router-dom";
import Brand from "../components/Brand.jsx";
import ShopWordmark from "../components/ShopWordmark.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

function PublicLayout({ children, landing = false, login = false }) {
  return (
    <div className={`public-layout${landing ? " landing-layout" : login ? " login-layout" : ""}`}>
      {landing ? (
        <header className="landing-header landing-container">
          <Link className="landing-brand" to="/" aria-label="Cellbank home">
            <ShopWordmark />
            <span>Repair Management System</span>
          </Link>
          <nav className="landing-header-actions" aria-label="Public navigation">
            <ThemeToggle compact />
            <Link className="landing-sign-in" to="/login">
              Staff Sign In
            </Link>
          </nav>
        </header>
      ) : !login && (
        <header className="public-header">
          <Brand />
        </header>
      )}

      <main className="public-content">{children}</main>
      {!landing && (
        <footer className="public-display-controls">
          <ThemeToggle />
        </footer>
      )}
    </div>
  );
}

export default PublicLayout;
