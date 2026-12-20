import { statusLabels } from "../features/repairs/repairOptions.js";
import { CheckCheck, CircleCheck, CircleX, ClipboardCheck, Clock, Package, Wrench } from "../components/UiIcons.jsx";

const statusIcons = {
  RECEIVED: ClipboardCheck,
  AWAITING_APPROVAL: Clock,
  IN_PROGRESS: Wrench,
  AWAITING_PARTS: Package,
  READY_FOR_RELEASE: CircleCheck,
  COMPLETED: CheckCheck,
  CANCELLED: CircleX,
};

function StatusBadge({ status }) {
  const statusClass = status.toLowerCase().replaceAll("_", "-");
  const Icon = statusIcons[status];

  return (
    <span className={`status-badge status-${statusClass}`}>
      {Icon && <Icon size={13} aria-hidden="true" />}
      {statusLabels[status] ?? status}
    </span>
  );
}

export default StatusBadge;
