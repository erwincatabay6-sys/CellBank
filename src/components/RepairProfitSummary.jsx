import "./repair-profit-summary.css";

const moneyFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

export default function RepairProfitSummary({ summary, description }) {
  const { repairProfit, missingPriceRepairs, noPartsRecordedRepairs } = summary ?? {};
  const hasProfit = Number.isFinite(repairProfit);

  return (
    <div className="repair-profit-summary">
      <div className="repair-profit-heading">
        <span>Repair Profit</span>
        <strong>{hasProfit ? moneyFormatter.format(repairProfit) : "Unavailable"}</strong>
      </div>
      {description && <p>{description}</p>}
      {missingPriceRepairs > 0 && (
        <p>
          {missingPriceRepairs === 1
            ? "1 completed repair has no agreed price."
            : `${missingPriceRepairs} completed repairs have no agreed price.`}
          {hasProfit && " Excluded from this subtotal."}
        </p>
      )}
      {noPartsRecordedRepairs > 0 && (
        <p>
          {noPartsRecordedRepairs === 1
            ? "1 calculated repair has no parts recorded."
            : `${noPartsRecordedRepairs} calculated repairs have no parts recorded.`}
          {" Included in this subtotal."}
        </p>
      )}
    </div>
  );
}
