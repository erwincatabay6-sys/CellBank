import { memo } from "react";

export default memo(function TechnicianActivity({ technicianActivity }) {
  return (
    <section className="page-content">
      <div className="report-detail-heading">
        <div>
          <h3>Technician Repair Activity</h3>
          <p className="workspace-section-description">
            Saved technician assignments for repairs received during the
            selected period, showing their current status.
          </p>
        </div>
      </div>

      {technicianActivity.length > 0 ? (
        <div
          className="report-table-wrapper"
          role="region"
          aria-label="Technician repair activity"
          tabIndex={0}
        >
          <table className="report-table">
            <thead>
              <tr>
                <th>Technician</th>
                <th>Repairs Handled</th>
                <th>Active</th>
                <th>Completed</th>
              </tr>
            </thead>

            <tbody>
              {technicianActivity.map((technician) => (
                <tr key={technician.id}>
                  <td>{technician.name}</td>
                  <td>{technician.repairsHandled}</td>
                  <td>{technician.activeRepairs}</td>
                  <td>{technician.completedRepairs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="workspace-empty-state">
          <strong>No technician activity available</strong>
          <p>
            Technician accounts and assignments will appear here when
            available.
          </p>
        </div>
      )}
    </section>

  );
});
