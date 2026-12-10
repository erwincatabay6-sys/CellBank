import { useExitProps } from "../../../components/ExitPresence.jsx";
import PendingAction from "../../../components/PendingAction.jsx";
import { useState } from "react";

import FieldFeedback from "../../../components/FieldFeedback.jsx";
import FeedbackNotice from "../../../components/FeedbackNotice.jsx";

import { X, Eye, EyeOff } from "../../../components/UiIcons.jsx";

function StaffAccountModal({
  feedbackVersion,
  initialUser = null,
  errorMessage = "",
  saving = false,
  onClose,
  onSave,
  onCancelPendingEmailChange,
}) {
  const exitProps = useExitProps();
  // -----------------------------
  // MODE
  // -----------------------------

  const isEditing = initialUser != null;
  const isAdmin = initialUser?.roles.includes("ADMIN") ?? false;

  // -----------------------------
  // FORM STATE
  // -----------------------------

  const [name, setName] = useState(initialUser?.name ?? "");

  const [username, setUsername] = useState(initialUser?.username ?? "");

  const [email, setEmail] = useState(initialUser?.email ?? "");

  const [password, setPassword] = useState("");

  const [validation, setValidation] = useState(null);
  const [cancellingEmail, setCancellingEmail] = useState(false);
  const [confirmingCancellation, setConfirmingCancellation] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [roles, setRoles] = useState(initialUser?.roles ?? ["TECHNICIAN"]);

  // -----------------------------
  // ROLE HANDLING
  // -----------------------------

  function handleRoleChange(role) {
    setRoles((currentRoles) => {
      if (currentRoles.includes(role)) {
        // Every account must retain
        // at least one role.
        if (currentRoles.length === 1) {
          return currentRoles;
        }

        return currentRoles.filter((currentRole) => currentRole !== role);
      }

      return [...currentRoles, role];
    });
  }

  // -----------------------------
  // SUBMISSION
  // -----------------------------

  function handleSubmit(event) {
    event.preventDefault();

    if (saving) {
      return;
    }

    const firstInvalid = [...event.currentTarget.elements].find((field) =>
      field.required && (!field.value.trim() || !field.validity.valid));
    if (firstInvalid) {
      setValidation({
        id: firstInvalid.id,
        message: firstInvalid.validity.typeMismatch ? "Enter a valid email address." : firstInvalid.placeholder + ".",
      });
      firstInvalid.focus();
      return;
    }
    setValidation(null);

    const userData = {
      name: name.trim(),

      username: username.trim(),

      email: email.trim(),

      roles: isAdmin ? initialUser.roles : roles,
    };

    // Password remains temporary form data.
    // The backend will hash it before storage.
    if (!isEditing) {
      userData.initialPassword = password;
    }

    onSave(userData);
  }

  return (
    <div className="modal-backdrop" {...exitProps}>
      <div className="device-modal">
        {/* =========================
                    HEADER
                ========================== */}
        <div className="modal-header">
          <div>
            <h3>{isEditing ? "Edit Staff Account" : "New Staff Account"}</h3>

            <p>
              {isEditing
                ? "Update staff information and role access."
                : "Create an authorized Cellbank staff account."}
            </p>
          </div>

          <button
            className="modal-close-button"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* =========================
                    STAFF FORM
                ========================== */}
        <form className="device-registration-form" noValidate onSubmit={handleSubmit}
          onChange={(event) => {
            if (event.target.id === validation?.id) setValidation(null);
          }}>
          <div className="modal-form-grid">
            {/* FULL NAME */}
            <div className="repair-form-group">
              <label htmlFor="staff-name">Full Name</label>

              <input
                aria-invalid={validation?.id === "staff-name"}
                aria-describedby={validation?.id === "staff-name" ? "staff-name-feedback" : undefined}
                id="staff-name"
                type="text"
                disabled={saving}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter staff name"
                required
              />
              <FieldFeedback id="staff-name" field={validation?.id} message={validation?.message} />
            </div>

            {/* USERNAME */}
            <div className="repair-form-group">
              <label htmlFor="staff-username">Username</label>

              <input
                aria-invalid={validation?.id === "staff-username"}
                aria-describedby={validation?.id === "staff-username" ? "staff-username-feedback" : undefined}
                id="staff-username"
                type="text"
                disabled={saving}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter username"
                required
              />
              <FieldFeedback id="staff-username" field={validation?.id} message={validation?.message} />
            </div>
          </div>

          {/* EMAIL */}
          <div className="repair-form-group">
            <label htmlFor="staff-email">Email Address</label>

            <input
              aria-invalid={validation?.id === "staff-email"}
              aria-describedby={validation?.id === "staff-email" ? "staff-email-feedback" : undefined}
              id="staff-email"
              type="email"
              disabled={saving}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter staff email"
              required
            />
            <FieldFeedback id="staff-email" field={validation?.id} message={validation?.message} />
          </div>

          {onCancelPendingEmailChange && (
            <div className="repair-form-group staff-email-change-actions">
              <small>
                Changing a verified address proposes a replacement. The active email stays in use until staff confirm it.
              </small>
              {confirmingCancellation ? (
                <div className="staff-email-cancellation interaction-enter">
                  <p>Cancel the pending replacement, if any? The active email will stay in use.</p>
                  <div className="modal-actions">
                    <button type="button" className="secondary-repair-button" disabled={saving}
                      onClick={() => setConfirmingCancellation(false)}>Keep proposal</button>
                    <button type="button" className="secondary-repair-button" disabled={saving}
                      onClick={async () => {
                        setCancellingEmail(true);
                        try {
                          await onCancelPendingEmailChange();
                          setConfirmingCancellation(false);
                        } finally {
                          setCancellingEmail(false);
                        }
                      }}>
                      <PendingAction pending={cancellingEmail} label="Cancel pending email change" pendingLabel="Cancelling email change" />
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="secondary-repair-button" disabled={saving}
                  onClick={() => setConfirmingCancellation(true)}>Cancel email change</button>
              )}
            </div>
          )}

          {/* INITIAL PASSWORD */}

          {!isEditing && (
            <div className="repair-form-group">
              <label htmlFor="staff-password">Initial Password</label>

              <div className="staff-password-input">
                <input
                  aria-invalid={validation?.id === "staff-password"}
                  aria-describedby={validation?.id === "staff-password" ? "staff-password-feedback" : undefined}
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter initial password"
                  autoComplete="new-password"
                  disabled={saving}
                  required
                />

                <button
                  className="staff-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="staff-password"
                  disabled={saving}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <FieldFeedback id="staff-password" field={validation?.id} message={validation?.message} />
            </div>
          )}

          {/* =========================
                        ROLES
                    ========================== */}
          <div className="repair-form-group">
            <label>Roles</label>

            <div className="staff-role-options">
              {isAdmin ? (
                <span>Admin (read-only)</span>
              ) : (
                <>
                  <label>
                    <input
                      type="checkbox"
                      disabled={saving}
                      checked={roles.includes("TECHNICIAN")}
                      onChange={() => handleRoleChange("TECHNICIAN")}
                    />

                    <span>Technician</span>
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      disabled={saving}
                      checked={roles.includes("FRONT_DESK")}
                      onChange={() => handleRoleChange("FRONT_DESK")}
                    />

                    <span>Front Desk</span>
                  </label>
                </>
              )}
            </div>
          </div>

          {/* =========================
                        FORM ERROR
                    ========================== */}
          {errorMessage && (
            <FeedbackNotice
              title="Check staff account details"
              className="administration-error"
              resetKey={[errorMessage, feedbackVersion]}
            >
              {errorMessage}
            </FeedbackNotice>
          )}

          {/* =========================
                        ACTIONS
                    ========================== */}

          <div className="modal-actions">
            <button
              className="cancel-repair-button"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              className="create-repair-button"
              type="submit"
              disabled={saving}
            >
              <PendingAction pending={saving && !cancellingEmail}
                label={isEditing ? "Save Changes" : "Create Account"}
                pendingLabel={isEditing ? "Saving account" : "Creating account"} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StaffAccountModal;
