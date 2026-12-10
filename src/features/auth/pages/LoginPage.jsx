import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "../../../components/UiIcons.jsx";
import ShopWordmark from "../../../components/ShopWordmark.jsx";
import FieldFeedback from "../../../components/FieldFeedback.jsx";
import { RequestError } from "../../../api/http.js";
import PendingAction from "../../../components/PendingAction.jsx";
import { useAuth } from "../context/AuthContext.jsx";

import useFeedbackState from "../../../hooks/useFeedbackState.js";
import FeedbackNotice from "../../../components/FeedbackNotice.jsx";

function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, sessionMessage } = useAuth();

  // -----------------------------
  // LOGIN STATE
  // -----------------------------

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [
    errorMessage,
    setErrorMessage,
    errorMessageVersion,
    errorMessageInline,
    errorMessageField,
  ] = useFeedbackState("", {
    toast: { variant: "error", title: "Unable to sign in" },
  });
  const [submitting, setSubmitting] = useState(false);

  // -----------------------------
  // LOGIN SUBMISSION
  // -----------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || loading) {
      return;
    }

    setErrorMessage("");

    if (!identifier.trim() || !password) {
      const missingIdentifier = !identifier.trim();
      const field = missingIdentifier ? "login-identifier" : "login-password";
      setErrorMessage(missingIdentifier ? "Enter your username or email." : "Enter your password.", { field });
      return;
    }

    setSubmitting(true);

    try {
      await login(identifier, password);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      if (error.status === 429) {
        const seconds = error.retryAfterSeconds;

        if (seconds) {
          const minutes = Math.ceil(seconds / 60);

          setErrorMessage(
            `Too many sign-in attempts. Please try again in about ${minutes} ${
              minutes === 1 ? "minute" : "minutes"
            }.`,
          );
        } else {
          setErrorMessage(
            "Too many sign-in attempts. Please wait before trying again.",
          );
        }
      } else if (error.status === 401) {
        setErrorMessage(
          "Unable to sign in. Check your credentials or contact your administrator.",
        );
      } else if (error.status === 403) {
        setErrorMessage(
          "Your security token could not be verified. Please try signing in again.",
        );
      } else if (error instanceof RequestError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Unable to complete sign-in. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-panels">
      <div className="login-brand-panel perimeter-highlight"><ShopWordmark /></div>
      <section className="public-card login-form-panel perimeter-highlight">
        {/* =========================
                    HEADER
            ========================= */}
        <div className="public-card-header">
          <h2>Staff Login</h2>

          <p>Sign in to access the Cellbank management system.</p>
        </div>

        {/* =========================
                  LOGIN FORM
            ========================= */}
        <form className="public-form" onSubmit={handleSubmit}>
          {/* USERNAME OR EMAIL */}
          <div className="form-group">
            <label htmlFor="login-identifier">Username or Email</label>

            <div className="login-input-shell">
              <input
                type="text"
                aria-invalid={errorMessageField === "login-identifier"}
                aria-describedby={
                  errorMessageField === "login-identifier"
                    ? "login-identifier-feedback"
                    : undefined
                }
                id="login-identifier"
                name="identifier"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Enter username or email"
                autoComplete="username"
                disabled={submitting}
              />
            </div>
            <FieldFeedback
              id="login-identifier"
              field={errorMessageField}
              message={errorMessage}
            />
          </div>

          {/* PASSWORD */}
          <div className="form-group">
            <label htmlFor="login-password">Password</label>

            <div className="login-password-input login-input-shell">
              <input
                type={showPassword ? "text" : "password"}
                aria-invalid={errorMessageField === "login-password"}
                aria-describedby={
                  errorMessageField === "login-password"
                    ? "login-password-feedback"
                    : undefined
                }
                id="login-password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                disabled={submitting}
              />

              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((previous) => !previous)}
                disabled={submitting}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <FieldFeedback
              id="login-password"
              field={errorMessageField}
              message={errorMessage}
            />
          </div>

          {/* RECOVERY LINK */}
          <div className="login-recovery-link">
            <Link to="/forgot-password">Forgot password or username?</Link>
          </div>

          {/* LOGIN ERROR */}
          {((errorMessage && errorMessageInline && !errorMessageField) || (!errorMessage && sessionMessage)) && (
            <FeedbackNotice
              title={errorMessage ? "Unable to sign in" : "Sign in again"}
              variant={errorMessage ? "error" : "info"}
              className="public-form-error"
              resetKey={[errorMessage, sessionMessage, errorMessageVersion]}
            >
              {errorMessage ||
                (sessionMessage ===
                "Your password was changed successfully. Please sign in again."
                  ? "Please sign in again to continue."
                  : sessionMessage)}
            </FeedbackNotice>
          )}

          {/* LOGIN ACTION */}
          <button
            className="primary-action"
            type="submit"
            disabled={submitting || loading}
            aria-busy={submitting}
          >
            <PendingAction pending={submitting} label="Login" pendingLabel="Signing in" icon={<LogIn size={20} aria-hidden="true" />} />
          </button>
        </form>
      </section>
    </div>
  );
}

export default LoginPage;
