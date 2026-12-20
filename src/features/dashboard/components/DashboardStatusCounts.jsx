import StatusBadge from "../../../components/StatusBadge.jsx";
import { repairStatuses } from "../../repairs/repairOptions.js";

function DashboardStatusCounts({ statusCounts }) {
  return (
    <div className="dashboard-status-grid">
      {repairStatuses.map(({ value: status }) => (
        <div key={status} className="dashboard-status-card">
          <StatusBadge status={status} />
          <strong>{statusCounts[status] ?? 0}</strong>
        </div>
      ))}
    </div>
  );
}

export default DashboardStatusCounts;
