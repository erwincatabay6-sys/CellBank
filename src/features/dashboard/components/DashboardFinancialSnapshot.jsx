import { formatRepairProfit, missingPriceNote } from "../../../utils/repairProfit.js";

function DashboardFinancialSnapshot({
  totalAgreedValue,
  totalCollected,
  outstandingBalance,
  repairProfitSummary,
}) {
  const profit = repairProfitSummary?.repairProfit;
  const note = missingPriceNote(repairProfitSummary?.missingPriceRepairs, profit);

  return (
    <div className="dashboard-financial-grid">
      <div className="dashboard-financial-card">
        <span>Agreed Repair Value</span>

        <strong>₱{totalAgreedValue.toFixed(2)}</strong>
      </div>

      <div className="dashboard-financial-card">
        <span>Payments Collected</span>

        <strong>₱{totalCollected.toFixed(2)}</strong>
      </div>

      <div className="dashboard-financial-card">
        <span>Outstanding Balance</span>

        <strong>₱{outstandingBalance.toFixed(2)}</strong>
      </div>

      <div className="dashboard-financial-card dashboard-profit-row">
        <span>Repair Profit</span>
        <strong>{formatRepairProfit(profit)}</strong>
        {note && <p>{note}</p>}
      </div>
    </div>
  );
}

export default DashboardFinancialSnapshot;
