const pesoFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

export function formatRepairProfit(amount) {
  return Number.isFinite(amount) ? pesoFormatter.format(amount) : "Unavailable";
}

export function missingPriceNote(count, profit) {
  if (!(count > 0)) return "";

  const repairs = count === 1 ? "1 repair" : `${count} repairs`;
  return Number.isFinite(profit)
    ? `${repairs} excluded for missing agreed prices.`
    : `${repairs} without an agreed price.`;
}
