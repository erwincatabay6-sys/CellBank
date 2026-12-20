import accountKey from "../../auth/accountKey.js";
import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import FeedbackNotice from "../../../components/FeedbackNotice.jsx";
import StatusBadge from "../../../components/StatusBadge.jsx";

import { CalendarDays, RotateCcw } from "../../../components/UiIcons.jsx";

import { hasAccess } from "../../../config/accessControl.js";
import { useAuth } from "../../auth/context/AuthContext.jsx";

import ReportLineChart from "../components/ReportLineChart.jsx";
import ReportDetailsTabs from "../components/ReportDetailsTabs.jsx";
import ReportsSkeleton from "../components/ReportsSkeleton.jsx";
import { formatReportDate, getManilaDate } from "../utils/dailyRepairProfit.js";
import { repairStatuses } from "../../repairs/repairOptions.js";
import { pesoFormatter } from "../../../utils/repairProfit.js";
import RepairRecords from "../components/RepairRecords.jsx";
import FinancialRecords from "../components/FinancialRecords.jsx";
import TechnicianActivity from "../components/TechnicianActivity.jsx";
import useReport from "../utils/useReport.js";

function toChartData(points) {
  return points.map((point) => ({
    key: point.month,
    label: new Date(`${point.month}-01T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    }),
    value: point.value,
  }));
}

function formatPeriod(startDate, endDate) {
  if (startDate && endDate) {
    return startDate === endDate ? formatReportDate(startDate) : `${formatReportDate(startDate)} – ${formatReportDate(endDate)}`;
  }
  if (startDate) return `From ${formatReportDate(startDate)}`;
  if (endDate) return `Through ${formatReportDate(endDate)}`;
  return "All Time";
}

function ReportsPage() {
  const { user } = useAuth();

  return <ReportsContent key={accountKey(user)} user={user} />;
}

function ReportsContent({ user }) {
  const navigate = useNavigate();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedProfitDate, setSelectedProfitDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [technicianFilter, setTechnicianFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [reloadCount, setReloadCount] = useState(0);
  const [activeTab, setActiveTab] = useState("repairs");

  const canView = hasAccess(user?.roles ?? [], "reports");

  const hasInvalidDateRange = Boolean(
    startDate && endDate && startDate > endDate,
  );

  const { report, loading, error } = useReport({
    startDate, endDate, reloadCount, canView, hasInvalidDateRange,
  });

  const {
    totalRepairs = 0,
    activeRepairs = 0,
    completedRepairs = 0,
  } = report?.repairSummary ?? {};

  const { totalPaymentsCollected = 0 } = report?.financialSummary ?? {};
  const repairVolumeData = useMemo(() => toChartData(report?.repairVolume ?? []), [report]);
  const handleRepairClick = useCallback((repairId) => {
    navigate(`/repairs/${repairId}`, { viewTransition: true });
  }, [navigate]);

  function handleClearPeriod() {
    setStartDate("");
    setEndDate("");
    setSelectedProfitDate("");
  }

  function handleToday() {
    const today = getManilaDate();
    setStartDate(today);
    setEndDate(today);
    setSelectedProfitDate(today);
  }

  if (!canView) {
    return (
      <section className="page-header">
        <h2>Access Denied</h2>
        <p>You do not have permission to view reports.</p>
      </section>
    );
  }

  return (
    <div className="reports-page">
      <section className="page-header report-heading">
        <div>
          <h2>Reports</h2>
          <p className="report-selected-period">
            {hasInvalidDateRange ? "Invalid date range" : formatPeriod(startDate, endDate)}
          </p>
          <p>Philippine time</p>
        </div>

        <div className="report-period-controls">
          <label className="report-date-field">
            <span>Start Date</span>
            <div>
              <CalendarDays size={17} />
              <input
                type="date"
                value={startDate}
                aria-invalid={hasInvalidDateRange}
                aria-describedby={
                  hasInvalidDateRange ? "report-date-error" : undefined
                }
                onChange={(event) => {
                  setStartDate(event.target.value);
                  setSelectedProfitDate("");
                }}
              />
            </div>
          </label>

          <label className="report-date-field">
            <span>End Date</span>
            <div>
              <CalendarDays size={17} />
              <input
                type="date"
                value={endDate}
                aria-invalid={hasInvalidDateRange}
                aria-describedby={
                  hasInvalidDateRange ? "report-date-error" : undefined
                }
                onChange={(event) => {
                  setEndDate(event.target.value);
                  setSelectedProfitDate("");
                }}
              />
            </div>
          </label>

          <div className="report-period-actions">
            <button className="secondary-repair-button report-reset-button" type="button" onClick={handleToday}>
              <CalendarDays size={17} aria-hidden="true" />
              Today
            </button>
            <button className="secondary-repair-button report-reset-button" type="button"
              onClick={handleClearPeriod} disabled={!startDate && !endDate && !selectedProfitDate}>
              <RotateCcw size={17} aria-hidden="true" />
              All Time
            </button>
          </div>
        </div>

        {hasInvalidDateRange && (
          <p id="report-date-error" className="report-date-error" role="alert">
            Start Date cannot be later than End Date.
          </p>
        )}
      </section>

      {loading && <ReportsSkeleton activeTab={activeTab} />}

      {!loading && error && (
        <section className="page-content">
          <FeedbackNotice
            title="Unable to load report"
            className="customer-form-error"
            role="alert"
            resetKey={[error]}
            actions={
              <button
                type="button"
                className="create-repair-button"
                onClick={() => setReloadCount((current) => current + 1)}
              >
                Try Again
              </button>
            }
          >
            <p>{error}</p>
          </FeedbackNotice>
        </section>
      )}

      {report && (
        <>
          <section className="report-summary-strip" aria-label="Period summary">
            <div>
              <span>Repairs received</span>
              <strong>{totalRepairs}</strong>
            </div>
            <div>
              <span>Still active</span>
              <strong>{activeRepairs}</strong>
            </div>
            <div>
              <span>Completed</span>
              <strong>{completedRepairs}</strong>
            </div>
            <div>
              <span>Payments received</span>
              <strong>{pesoFormatter.format(totalPaymentsCollected)}</strong>
            </div>
          </section>

          <section className="report-chart-grid" aria-label="Repair analytics">
            <article className="report-chart-card">
              <div className="report-chart-header">
                <h3>Repair Volume Over Time</h3>
                <p>Repairs received by month.</p>
              </div>
              <ReportLineChart
                data={repairVolumeData}
                ariaLabel="Line chart showing repair volume over time"
              />
            </article>

            <article className="report-chart-card">
              <div className="report-chart-header">
                <h3>Repairs by Status</h3>
                <p>Current status of repairs received in the selected period.</p>
              </div>
              <dl className="report-status-list">
                {repairStatuses.map(({ value }) => (
                  <div key={value}>
                    <dt><StatusBadge status={value} /></dt>
                    <dd>{report.statusCounts[value] ?? 0}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </section>

          <ReportDetailsTabs
            selected={activeTab}
            onSelect={setActiveTab}
            panels={{
              repairs: (
                <RepairRecords
                  report={report}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  technicianFilter={technicianFilter}
                  setTechnicianFilter={setTechnicianFilter}
                  onRepairClick={handleRepairClick}
                />
              ),
              financial: (
                <FinancialRecords
                  report={report}
                  startDate={startDate}
                  endDate={endDate}
                  selectedProfitDate={selectedProfitDate}
                  setSelectedProfitDate={setSelectedProfitDate}
                  paymentStatusFilter={paymentStatusFilter}
                  setPaymentStatusFilter={setPaymentStatusFilter}
                  onRepairClick={handleRepairClick}
                />
              ),
              technicians: <TechnicianActivity technicianActivity={report.technicianActivity} />,
            }}
          />
        </>
      )}
    </div>
  );
}

export default ReportsPage;
