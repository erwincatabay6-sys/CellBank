import ExitPresence from "../../../components/ExitPresence.jsx";
import { useState } from "react";
import { ReceiptText } from "../../../components/UiIcons.jsx";
import { useNavigate } from "react-router-dom";

import StatusBadge from "../../../components/StatusBadge.jsx";
import IntakeReceiptDialog from "./IntakeReceiptDialog.jsx";

function RepairTable({ repairs = [], canOpen = true }) {
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);

  if (repairs.length === 0) {
    return (
      <div className="workspace-empty-state">
        <strong>No matching repairs</strong>
        <p>Try changing the search term or repair filters.</p>
      </div>
    );
  }

  return (
    <div
      className="repair-table-wrapper"
      role="region"
      aria-label="Repair records"
      tabIndex={0}
    >
      <table className="repair-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col">Reference</th>
            <th scope="col">Customer</th>
            <th scope="col">Device</th>
            <th scope="col">Technician</th>
            <th scope="col">Status</th>
          </tr>
        </thead>

        <tbody role="rowgroup">
          {repairs.map((repair) => {
            const hasTrackingCode =
              typeof repair.trackingCode === "string" && Boolean(repair.trackingCode.trim());

            return (
              <tr
                key={repair.id}
                role="row"
                className={canOpen ? "repair-row" : undefined}
                onClick={
                  canOpen ? () => navigate(`/repairs/${repair.id}`, { viewTransition: true }) : undefined
                }
              >
                <td className="repair-list-reference" role="cell">
                  {canOpen ? (
                    <button
                      className="repair-reference-button"
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        navigate(`/repairs/${repair.id}`, { viewTransition: true });
                      }}
                      aria-label={`Open repair ${repair.reference}`}
                    >
                      {repair.reference}
                    </button>
                  ) : (
                    repair.reference
                  )}
                </td>

                <td role="cell">
                  <span className="repair-list-mobile-label" aria-hidden="true">Customer</span>
                  {repair.customer}
                </td>
                <td role="cell">
                  <span className="repair-list-mobile-label" aria-hidden="true">Device</span>
                  {repair.device}
                </td>
                <td role="cell">
                  <span className="repair-list-mobile-label" aria-hidden="true">Technician</span>
                  {repair.technician ?? "Unassigned"}
                </td>

                <td className="repair-list-status" role="cell">
                  <div className="repair-list-status-actions">
                    <StatusBadge status={repair.status} />
                    {canOpen && (
                      <button
                        className="icon-button repair-list-receipt"
                        type="button"
                        aria-label={`Intake receipt for ${repair.reference}`}
                        aria-haspopup="dialog"
                        disabled={!hasTrackingCode}
                        title={hasTrackingCode ? "Intake receipt" : "No tracking code is recorded for this repair"}
                        onClick={(event) => {
                          event.stopPropagation();
                          setReceipt({ repair, trigger: event.currentTarget });
                        }}
                      >
                        <ReceiptText size={18} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ExitPresence open={Boolean(receipt)}>
        {receipt && (
          <IntakeReceiptDialog
            repair={receipt.repair}
            device={receipt.repair.receiptDevice}
            trigger={receipt.trigger}
            onClose={() => setReceipt(null)}
          />
        )}
      </ExitPresence>
    </div>
  );
}

export default RepairTable;
