import { memo, useMemo } from "react";
import FinancialReportTable from "./FinancialReportTable.jsx";
import { pesoFormatter } from "../../../utils/repairProfit.js";
import PaymentsReceivedChart from "./PaymentsReceivedChart.jsx";
import RepairProfitChart from "./RepairProfitChart.jsx";
import DailyRepairReport from "./DailyRepairReport.jsx";
import { getManilaDate } from "../utils/dailyRepairProfit.js";
import buildPaymentChart from "../utils/buildPaymentChart.js";

export default memo(function FinancialRecords({
  report, startDate, endDate, selectedProfitDate, setSelectedProfitDate,
  paymentStatusFilter, setPaymentStatusFilter, onRepairClick,
}) {
  const {
    totalAgreedValue = 0,
    totalPaymentsCollected = 0,
    totalOutstandingBalance = 0,
    paidRepairs = 0,
    partiallyPaidRepairs = 0,
    unpaidRepairs = 0,
    priceNotAgreedRepairs = 0,
  } = report.financialSummary;

  const { dailyRepairProfit, financialRecords, paymentTrend } = report;
  const { dailyProfit, latestProfitDate } = useMemo(() => {
    if (!Array.isArray(dailyRepairProfit)) return {};
    const dailyProfit = new Map();
    let latestProfitDate = "";
    for (const day of dailyRepairProfit) {
      dailyProfit.set(day.date, day);
      if (day.date > latestProfitDate) latestProfitDate = day.date;
    }
    return { dailyProfit, latestProfitDate };
  }, [dailyRepairProfit]);
  const profitDate = selectedProfitDate || latestProfitDate || endDate || startDate || getManilaDate();
  const paymentChart = useMemo(
    () => buildPaymentChart(paymentTrend, startDate, endDate),
    [paymentTrend, startDate, endDate],
  );

  const filteredFinancialRecords = financialRecords.filter(
    (record) =>
      paymentStatusFilter === "ALL" ||
      record.paymentStatus === paymentStatusFilter,
  );

  return (
    <>
      <section className="page-content">
        <div className="report-detail-heading">
          <div>
            <h3>Financial Summary</h3>
            <p className="workspace-section-description">
              Agreed values and current balances belong to repairs received
              in the selected period. Payments Received includes all
              payments recorded during that period, including payments for
              older repairs.
            </p>
          </div>
        </div>

        <div className="financial-summary-grid">
          <div>
            <span>Agreed Repair Value</span>
            <strong>{pesoFormatter.format(totalAgreedValue)}</strong>
          </div>
          <div>
            <span>Payments Received</span>
            <strong>{pesoFormatter.format(totalPaymentsCollected)}</strong>
          </div>
          <div>
            <span>Outstanding Balance</span>
            <strong>{pesoFormatter.format(totalOutstandingBalance)}</strong>
          </div>
        </div>

        <div className="financial-status-grid">
          <div>
            <span>Paid Repairs</span>
            <strong>{paidRepairs}</strong>
          </div>
          <div>
            <span>Partially Paid</span>
            <strong>{partiallyPaidRepairs}</strong>
          </div>
          <div>
            <span>Unpaid</span>
            <strong>{unpaidRepairs}</strong>
          </div>
          <div>
            <span>Price Not Agreed</span>
            <strong>{priceNotAgreedRepairs}</strong>
          </div>
        </div>

        <div className="report-financial-charts">
          <PaymentsReceivedChart {...paymentChart} isAllTime={!startDate && !endDate} />
          <RepairProfitChart
            summary={report.repairProfitSummary}
            daysByDate={dailyProfit}
            date={profitDate}
            startDate={startDate}
            endDate={endDate}
            onSelectDate={setSelectedProfitDate}
          />
        </div>
      </section>

      <DailyRepairReport
        date={profitDate}
        day={dailyProfit?.get(profitDate)}
        available={Boolean(dailyProfit)}
        startDate={startDate}
        endDate={endDate}
        onSelectDate={setSelectedProfitDate}
        onRepairClick={onRepairClick}
      />

      <section className="page-content">
        <div className="report-detail-heading">
          <div>
            <h3>Financial Records</h3>
            <p className="workspace-section-description">
              Current payment totals and balances for repairs received in
              the selected period, including payments recorded outside that
              period.
            </p>
          </div>
        </div>

        <div className="financial-record-filters">
          <select
            value={paymentStatusFilter}
            onChange={(event) => setPaymentStatusFilter(event.target.value)}
            aria-label="Filter by payment status"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Price Not Agreed">Price Not Agreed</option>
          </select>
        </div>

        <div className="report-result-count">
          Showing <strong>{filteredFinancialRecords.length}</strong> of{" "}
          <strong>{financialRecords.length}</strong> financial records
        </div>

        {filteredFinancialRecords.length > 0 ? (
          <FinancialReportTable
            records={filteredFinancialRecords}
            onRepairClick={onRepairClick}
          />
        ) : (
          <div className="workspace-empty-state">
            <strong>No financial records found</strong>
            <p>Try changing the report period or payment-status filter.</p>
          </div>
        )}
      </section>
    </>
  );
});
