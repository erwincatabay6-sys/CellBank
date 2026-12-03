import { useLayoutEffect, useRef, useState } from "react";

import FieldFeedback from "../../../components/FieldFeedback.jsx";
import PendingAction from "../../../components/PendingAction.jsx";
import useFeedbackState from "../../../hooks/useFeedbackState.js";
import FeedbackNotice from "../../../components/FeedbackNotice.jsx";

import { useAuth } from "../../auth/context/AuthContext.jsx";

import { Camera, UserCircle } from "lucide-react";

function ProfileSettings({ user }) {
  // -----------------------------
  // PROFILE STATE
  // -----------------------------

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user.name);
  const editButton = useRef(null);
  const nameInput = useRef(null);
  const pictureInput = useRef(null);

  const profileImage = user.profileImageUrl;
  const [uploadingImage, setUploadingImage] = useState(false);
  const [, setImageMessage] = useFeedbackState("", {
    toast: { variant: "success", title: "Profile picture updated" },
  });
  const [
    imageError,
    setImageError,
    imageErrorVersion,
    imageErrorInline,
    imageErrorField,
  ] = useFeedbackState("");
  const { updateProfile, uploadProfileImage } = useAuth();

  const [saving, setSaving] = useState(false);
  const [, setMessage] = useFeedbackState("", {
    toast: { variant: "success", title: "Profile updated" },
  });
  const [error, setError, errorVersion, errorInline, errorField] =
    useFeedbackState("");
  useLayoutEffect(() => {
    if (editing) nameInput.current?.focus();
  }, [editing]);

  function closeEditor() {
    setEditing(false);
    setError("");
    editButton.current?.focus();
  }

  function toggleEditor() {
    if (editing) {
      closeEditor();
    } else {
      setFullName(user.name);
      setError("");
      setEditing(true);
    }
  }

  // -----------------------------
  // PROFILE IMAGE
  // -----------------------------

  async function handleProfileImageChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || uploadingImage) {
      return;
    }

    setImageMessage("");
    setImageError("");

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setImageError("Please select a JPG or PNG image.", {
        field: "profile-picture",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError("Please select an image no larger than 2 MB.", {
        field: "profile-picture",
      });
      return;
    }

    setUploadingImage(true);

    try {
      await uploadProfileImage(file);
      setImageMessage("Profile picture updated successfully.");
    } catch (error) {
      setImageError(error.message || "Unable to upload your profile picture.", {
        toast: { variant: "error", title: "Unable to upload picture" },
      });
    } finally {
      setUploadingImage(false);
    }
  }

  // -----------------------------
  // PROFILE SUBMISSION
  // -----------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setMessage("");
    setError("");

    const name = fullName.trim();

    if (!name) {
      setError("Full name is required.", { field: "account-full-name" });
      return;
    }

    if (name.length > 120) {
      setError("Full name must not exceed 120 characters.", {
        field: "account-full-name",
      });
      return;
    }

    setSaving(true);

    try {
      await updateProfile(name);
      closeEditor();
      setMessage("Full name updated successfully.");
    } catch (error) {
      setError(
        error.errors?.name ||
          error.message ||
          "Unable to update your name. Please try again.",
        {
          field: error.errors?.name ? "account-full-name" : null,
          toast: Object.keys(error.errors || {}).length
            ? false
            : { variant: "error", title: "Unable to update profile" },
        },
      );
    } finally {
      setSaving(false);
    }
  }

  const isActive = user.status === "ACTIVE";

  return (
    <section className="page-content">
      <div className="workspace-section-header">
        <h3>Profile</h3>
      </div>

      <div className="account-profile-row">
        <div className="account-profile-photo">
          <div className="profile-picture-preview">
            {profileImage ? (
              <img src={profileImage} alt="Profile" />
            ) : (
              <UserCircle size={42} aria-hidden="true" />
            )}
          </div>

          <button
            className="secondary-repair-button"
            type="button"
            onClick={() => pictureInput.current?.click()}
            disabled={uploadingImage}
            aria-busy={uploadingImage}
            aria-describedby={imageErrorField ? "profile-picture-feedback" : undefined}
          >
            <PendingAction pending={uploadingImage} label="Change photo" pendingLabel="Uploading photo" icon={<Camera size={18} aria-hidden="true" />} />
          </button>

          <input
            id="profile-picture"
            ref={pictureInput}
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleProfileImageChange}
            disabled={uploadingImage}
            hidden
          />
        </div>

        <div className="account-profile-identity">
          <strong>{user.name}</strong>
          <span className={`account-status ${isActive ? "active" : ""}`}>
            {isActive ? "Active" : "Inactive"}
          </span>
        </div>

        <button
          ref={editButton}
          className="secondary-repair-button"
          type="button"
          aria-expanded={editing}
          aria-controls="account-name-editor"
          aria-disabled={saving || undefined}
          onClick={() => { if (!saving) toggleEditor(); }}
        >
          Edit name
        </button>
      </div>

      <span className="loading-announcement" role="status">
        {uploadingImage ? "Uploading photo" : ""}
      </span>
      <FieldFeedback
        id="profile-picture"
        field={imageErrorField}
        message={imageError}
      />
      {imageError && imageErrorInline && !imageErrorField && (
        <FeedbackNotice
          title="Check your profile picture"
          className="account-form-message"
          role="alert"
          resetKey={[imageError, imageErrorVersion]}
        >
          {imageError}
        </FeedbackNotice>
      )}

      <div id="account-name-editor" hidden={!editing}>
        {editing && (
          <form className="account-settings-form" onSubmit={handleSubmit}>
            <div className="repair-form-group">
              <label htmlFor="account-full-name">Full name</label>
              <input
                ref={nameInput}
                aria-invalid={errorField === "account-full-name"}
                aria-describedby={errorField === "account-full-name" ? "account-full-name-feedback" : undefined}
                id="account-full-name"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={120}
                disabled={saving}
                required
              />
              <FieldFeedback id="account-full-name" field={errorField} message={error} />
            </div>

            {error && errorInline && !errorField && (
              <FeedbackNotice
                title="Check your name"
                className="account-form-message"
                role="alert"
                resetKey={[error, errorVersion]}
              >
                {error}
              </FeedbackNotice>
            )}

            <div className="account-form-actions">
              <button className="secondary-repair-button" type="button" disabled={saving} onClick={closeEditor}>
                Cancel
              </button>
              <button className="create-repair-button" type="submit" disabled={saving} aria-busy={saving}>
                <PendingAction pending={saving} label="Save" pendingLabel="Saving name" />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default ProfileSettings;
