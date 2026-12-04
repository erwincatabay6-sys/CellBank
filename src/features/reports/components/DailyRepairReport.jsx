import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

import { formatRepairProfit, missingPriceNote } from "../../../utils/repairProfit.js";
import { groupDailyRepairs } from "../utils/dailyRepairProfit.js";

export default function DailyRepairReport({
  date, day, available, startDate, endDate, onSelectDate, onRepairClick,
}) {
  const total = day ? day.summary?.repairProfit : 0;

  return (
    <section className="report-chart-card daily-repair-report" aria-labelledby="daily-repair-heading">
      <div className="daily-repair-heading">
        <h4 id="daily-repair-heading">Daily Repair Report</h4>
        <div className="daily-repair-controls">
          <label className="report-date-field daily-repair-date">
            <span className="report-visually-hidden">Daily repair date</span>
            <div>
              <input
                type="date"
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
          </label>
          <p className="daily-profit-total" aria-live="polite">
            <span>Total Profit</span>
            <strong>{formatRepairProfit(available ? total : null)}</strong>
          </p>
        </div>
      </div>

      {!available ? (
        <p className="daily-repair-empty">Daily repair data is unavailable.</p>
      ) : day?.repairs?.length ? (
        <>
          {day.summary?.missingPriceRepairs > 0 && (
            <p className="daily-profit-note">
              {missingPriceNote(day.summary.missingPriceRepairs, total)}
            </p>
          )}
          <DailyRepairTable key={date} repairs={day.repairs} onRepairClick={onRepairClick} />
        </>
      ) : (
        <p className="daily-repair-empty">No completed repairs on this date</p>
      )}
    </section>
  );
}

function DailyRepairTable({ repairs, onRepairClick }) {
  const [expanded, setExpanded] = useState(new Set());
  const groups = groupDailyRepairs(repairs);

  function toggleGroup(id) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="report-table-wrapper daily-repair-table-wrapper" role="region"
      aria-label="Daily repair details" tabIndex={0}>
      <table className="report-table daily-repair-table">
        <thead>
          <tr>
            <th scope="col">Repair reference</th>
            <th scope="col">Agreed price</th>
            <th scope="col">Parts cost</th>
            <th scope="col">Profit</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => {
            const isExpanded = expanded.has(group.id);
            const Chevron = isExpanded ? ChevronDown : ChevronRight;

            return (
              <Fragment key={group.id ?? "unassigned"}>
                <tr className="daily-technician-row">
                  <td colSpan={3}>
                    <button type="button" className="daily-technician-toggle"
                      aria-expanded={isExpanded} onClick={() => toggleGroup(group.id)}>
                      <Chevron size={16} aria-hidden="true" />
                      <strong>{group.name}</strong>
                      <span>{group.repairs.length} completed</span>
                    </button>
                  </td>
                  <td>
                    <strong>{formatRepairProfit(group.subtotal)}</strong>
                    {group.missingCount > 0 && (
                      <span className="daily-group-note">
                        {missingPriceNote(group.missingCount, group.subtotal)}
                      </span>
                    )}
                  </td>
                </tr>
                {isExpanded && group.repairs.map((repair) => (
                  <tr key={repair.repairId} className="daily-repair-row">
                    <td>
                      <button type="button" className="record-link"
                        aria-label={`Open repair ${repair.repairReference}`}
                        onClick={() => onRepairClick(repair.repairId)}>
                        {repair.repairReference}
                      </button>
                    </td>
                    <td>{Number.isFinite(repair.agreedPrice)
                      ? formatRepairProfit(repair.agreedPrice)
                      : "Not agreed"}</td>
                    <td>{formatRepairProfit(repair.recordedPartsCost)}</td>
                    <td>{formatRepairProfit(repair.repairProfit)}</td>
                  </tr>
                ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
