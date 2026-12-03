const roleLabels = {
  ADMIN: "Administrator",
  TECHNICIAN: "Technician",
  FRONT_DESK: "Front Desk",
};

export default function AccountInformation({ user }) {
  const roles = (user.roles ?? []).map((role) => roleLabels[role] ?? role);

  return (
    <section className="page-content">
      <div className="workspace-section-header">
        <h3>Account details</h3>
      </div>

      <dl className="account-information-grid">
        <div>
          <dt>Username</dt>
          <dd>{user.username}</dd>
        </div>
        <div>
          <dt>Assigned roles</dt>
          <dd>{roles.join(" / ") || "None assigned"}</dd>
        </div>
      </dl>
      <p className="account-field-hint">Managed through Administration</p>
    </section>
  );
}
