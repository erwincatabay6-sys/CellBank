import ExitPresence, { useExitProps } from "../../../components/ExitPresence.jsx";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "../../../components/UiIcons.jsx";

import { formatRepairProfit } from "../../../utils/repairProfit.js";
import ReportColumnChart from "./ReportColumnChart.jsx";

export default function PaymentsReceivedChart({ data, periodLabel, isAllTime }) {
  const [showData, setShowData] = useState(false);
  const triggerRef = useRef(null);

  return (
    <article className="report-chart-card">
      <div className="report-chart-header payments-chart-header">
        <div>
          <h4>Payments Received by Month — {periodLabel}</h4>
          <p>
            {isAllTime
              ? "Monthly payments for the current year. All Time totals above include every year."
              : "Monthly payments within the selected date filters; boundary months may cover only part of the month."}{" "}
            Months without recorded payments show ₱0.
          </p>
        </div>
        <button ref={triggerRef} type="button" className="secondary-repair-button payments-data-button"
          aria-haspopup="dialog" onClick={() => setShowData(true)} disabled={!data.length}>
          View data
        </button>
      </div>

      <ReportColumnChart data={data} ariaLabel={`Monthly payments received: ${periodLabel}`} />
      <ExitPresence open={showData}>
        <PaymentsDataDialog data={data} periodLabel={periodLabel}
          triggerRef={triggerRef} onClose={() => setShowData(false)} />
      </ExitPresence>
    </article>
  );
}

function PaymentsDataDialog({ data, periodLabel, triggerRef, onClose }) {
  const exitProps = useExitProps();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const tableRegionRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    closeRef.current.focus();

    return () => {
      dialog.close();
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [triggerRef]);

  function handleKeyDown(event) {
    if (event.key !== "Tab") return;

    const boundary = event.shiftKey ? closeRef.current : tableRegionRef.current;
    if (document.activeElement === boundary) {
      event.preventDefault();
      (event.shiftKey ? tableRegionRef.current : closeRef.current).focus();
    }
  }

  return createPortal(
    <dialog {...exitProps} ref={dialogRef} className="device-modal status-details-modal payments-data-dialog"
      aria-labelledby="payments-data-title" aria-describedby="payments-data-period"
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}>
      <div className="modal-header">
        <div>
          <h3 id="payments-data-title">Payments Received by Month</h3>
          <p id="payments-data-period">{periodLabel}</p>
        </div>
        <button ref={closeRef} type="button" className="modal-close-button"
          aria-label="Close payments data" onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div ref={tableRegionRef} className="status-details-body report-table-wrapper"
        role="region" aria-label="Monthly payments data" tabIndex={0}>
        <table className="report-table payments-data-table">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Payments received</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.key}>
                <th scope="row">{item.label}</th>
                <td>{formatRepairProfit(item.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </dialog>,
    document.body,
  );
}
