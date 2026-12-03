import { useAuth } from "../../auth/context/AuthContext.jsx";
import ProfileSettings from "../components/ProfileSettings.jsx";
import AccountInformation from "../components/AccountInformation.jsx";
import PasswordSettings from "../components/PasswordSettings.jsx";
import EmailVerificationSettings from "../components/EmailVerificationSettings.jsx";

import "../account.css";

function AccountSettingsPage() {
  const { user } = useAuth();

  return (
    <div className="account-settings-column">
      <section className="page-header">
        <h2>Account Settings</h2>
        <p>Manage your personal account information and security.</p>
      </section>

      {user ? (
        <>
          <ProfileSettings key={user.id} user={user} />
          <AccountInformation user={user} />
          <section className="page-content">
            <div className="workspace-section-header">
              <h3>Security</h3>
            </div>
            <EmailVerificationSettings key={user.id} user={user} />
            <PasswordSettings key={user.id} />
          </section>
        </>
      ) : (
        <section className="page-content">
          <div className="workspace-empty-state">
            <strong>Account unavailable</strong>
            <p>Your account information could not be loaded.</p>
          </div>
        </section>
      )}
    </div>
  );
}

export default AccountSettingsPage;
