import { Fragment } from "react";

import { formatRepairProfit, missingPriceNote } from "../../../utils/repairProfit.js";
import { groupDailyRepairs } from "../utils/dailyRepairProfit.js";

export default function DailyRepairReport({
  date, day, available, startDate, endDate, onSelectDate, onRepairClick,
}) {
  const repairs = day?.repairs ?? [];
  const total = day ? day.summary?.repairProfit : 0;
  const note = missingPriceNote(day?.summary?.missingPriceRepairs, total);

  return (
    <section className="page-content daily-repair-report" aria-labelledby="daily-repair-heading">
      <div className="report-detail-heading daily-repair-heading">
        <h3 id="daily-repair-heading">Daily Repair Report</h3>

        <div className="report-date-field daily-repair-date">
          <div>
            <input
              type="date"
              aria-label="Daily repair date"
              value={date}
              min={startDate || undefined}
              max={endDate || undefined}
              disabled={!available}
              onChange={(event) => {
                if (/^\d{4}-\d{2}-\d{2}$/.test(event.target.value) && event.target.validity.valid) {
                  onSelectDate(event.target.value);
                }
              }}
            />
          </div>
        </div>

        <div className="daily-repair-totals" aria-live="polite">
          {available && (
            <span><strong>{repairs.length}</strong> {repairs.length === 1 ? "completed repair" : "completed repairs"}</span>
          )}
          <span>Total repair profit <strong>{formatRepairProfit(available ? total : null)}</strong></span>
        </div>
      </div>

      {note && <p className="daily-profit-note">{note}</p>}
      {!available && (
        <div className="workspace-empty-state"><strong>Daily repair data is unavailable</strong></div>
      )}
      {available && (repairs.length ? (
        <DailyRepairTable key={date} repairs={repairs} onRepairClick={onRepairClick} />
      ) : (
        <div className="workspace-empty-state"><strong>No completed repairs on this date</strong></div>
      ))}
    </section>
  );
}

function DailyRepairTable({ repairs, onRepairClick }) {
  const groups = groupDailyRepairs(repairs);

  return (
    <div className="report-table-wrapper daily-repair-table-wrapper" role="region"
      aria-label="Daily repair details" tabIndex={0}>
      <table className="report-table daily-repair-table">
        <thead>
          <tr>
            <th scope="col">Technician</th>
            <th scope="col">Repair reference</th>
            <th scope="col">Agreed price</th>
            <th scope="col">Parts cost</th>
            <th scope="col">Repair profit</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <Fragment key={group.id ?? "unassigned"}>
              {group.repairs.map((repair) => (
                <tr key={repair.repairId}>
                  <td>{group.name}</td>
                  <td>
                    <button type="button" className="record-link"
                      aria-label={`Open repair ${repair.repairReference}`}
                      onClick={() => onRepairClick(repair.repairId)}>
                      {repair.repairReference}
                    </button>
                  </td>
                  <td>{formatRepairProfit(repair.agreedPrice)}</td>
                  <td>{formatRepairProfit(repair.recordedPartsCost)}</td>
                  <td>{formatRepairProfit(repair.repairProfit)}</td>
                </tr>
              ))}
              {group.repairs.length > 1 && (
                <tr className="daily-technician-subtotal">
                  <th scope="row" colSpan={4}>
                    {group.name} subtotal
                    <span>{group.repairs.length} completed</span>
                    {group.missingCount > 0 && (
                      <span className="daily-group-note">
                        {missingPriceNote(group.missingCount, group.subtotal)}
                      </span>
                    )}
                  </th>
                  <td><strong>{formatRepairProfit(group.subtotal)}</strong></td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
