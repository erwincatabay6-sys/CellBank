import { Link } from "react-router-dom";
import Brand from "../components/Brand.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

function PublicLayout({ children, landing = false, login = false }) {
  return (
    <div className={`public-layout${landing ? " landing-layout" : login ? " login-layout" : ""}`}>
      <header className="public-header">
        {landing ? (
          <>
            <Link className="landing-brand" to="/" aria-label="Cellbank home">
              <Brand nameAs="div" legacy />
            </Link>
            <nav className="landing-header-actions" aria-label="Public navigation">
              <ThemeToggle legacy />
              <Link className="landing-sign-in" to="/login">
                Staff Sign In
              </Link>
            </nav>
          </>
        ) : (
          <>
            {!login && <Brand />}
            <ThemeToggle />
          </>
        )}
      </header>

      <main className="public-content">{children}</main>
    </div>
  );
}

export default PublicLayout;
