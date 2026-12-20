import FeedbackNotice from "../../../components/FeedbackNotice.jsx";
import { LoadingStatus } from "../../../components/PendingAction.jsx";
import useRepairHistory from "../../customers/hooks/useRepairHistory.js";

function PreviousRepairs({ customerId, deviceId, disabled }) {
  const { repairs, loading, error, retry } = useRepairHistory(customerId, deviceId);

  if (loading) return <LoadingStatus>Loading previous repairs</LoadingStatus>;
  if (error) {
    return (
      <FeedbackNotice
        title="Unable to load repair history"
        className="customer-field-error"
        resetKey={[customerId, deviceId, error]}
        actions={
          <button className="secondary-repair-button" type="button" disabled={disabled} onClick={retry}>
            Retry
          </button>
        }
      >
        {error}
      </FeedbackNotice>
    );
  }

  const count = repairs.length;
  return <strong>{count ? `${count} previous ${count === 1 ? "repair" : "repairs"}` : "No previous repairs"}</strong>;
}

export default function SelectedDevice({ customerId, device, disabled }) {
  return (
    <div className="selected-device-summary">
      <h4>Selected Device</h4>
      <div className="selected-device-grid">
        <div><span>Device Type</span><strong>{device.type}</strong></div>
        <div><span>Device</span><strong>{device.brand} {device.model}</strong></div>
        <div><span>Serial Number</span><strong>{device.serialNumber || "Not recorded"}</strong></div>
        <div><span>IMEI</span><strong>{device.imei || "Not recorded"}</strong></div>
        <div>
          <span>Previous Repairs</span>
          <PreviousRepairs customerId={customerId} deviceId={device.id} disabled={disabled} />
        </div>
        <div><span>Notes</span><strong>{device.notes || "Not recorded"}</strong></div>
      </div>
    </div>
  );
}
