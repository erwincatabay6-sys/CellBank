import { ChevronLeft, ChevronRight } from "../../../components/UiIcons.jsx";

import { missingPriceNote } from "../../../utils/repairProfit.js";
import { buildDailyProfitChart, formatReportDate } from "../utils/dailyRepairProfit.js";
import ReportColumnChart from "./ReportColumnChart.jsx";
import AnimatedProfit from "./AnimatedProfit.jsx";

export default function RepairProfitChart({
  summary, daysByDate, date, startDate, endDate, onSelectDate,
}) {
  const chart = daysByDate && buildDailyProfitChart(daysByDate, date, startDate, endDate);
  const total = summary?.repairProfit;
  const note = missingPriceNote(summary?.missingPriceRepairs, total);

  return (
    <article className="report-chart-card">
      <div className="report-chart-header repair-profit-chart-header">
        <div>
          <h4>Repair Profit</h4>
          {chart?.data.length > 0 && (
            <p>Daily · {formatReportDate(chart.data[0].key)}
              {chart.data.length > 1 && ` – ${formatReportDate(chart.data.at(-1).key)}`}
            </p>
          )}
        </div>
        <div className="repair-profit-period">
          <p>Period Total <AnimatedProfit value={total} /></p>
          {note && <p>{note}</p>}
        </div>
      </div>

      {chart?.data.length ? (
        <>
          <ReportColumnChart data={chart.data} ariaLabel="Daily repair profit"
            selectedKey={date} onSelect={onSelectDate} />
          {(chart.previousDate || chart.nextDate) && (
            <div className="daily-chart-navigation">
              <button type="button" className="secondary-repair-button"
                disabled={!chart.previousDate} onClick={() => onSelectDate(chart.previousDate)}>
                <ChevronLeft size={15} aria-hidden="true" /> Previous 10 days
              </button>
              <button type="button" className="secondary-repair-button"
                disabled={!chart.nextDate} onClick={() => onSelectDate(chart.nextDate)}>
                Next 10 days <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="report-chart-empty">Daily repair profit is unavailable.</div>
      )}
    </article>
  );
}
