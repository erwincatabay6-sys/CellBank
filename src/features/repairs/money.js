export const MONEY_PATTERN = /^\d{1,10}(?:\.\d{1,2})?$/;

export function toCents(value) {
  if (value == null || value === "") {
    return null;
  }

  const text = String(value).trim();

  if (!MONEY_PATTERN.test(text)) {
    return null;
  }

  const [whole, fraction = ""] = text.split(".");

  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}

export function formatCents(value) {
  if (value == null) return "—";
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const whole = (absolute / 100n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const fraction = (absolute % 100n).toString().padStart(2, "0");

  return `${negative ? "-" : ""}₱${whole}.${fraction}`;
}

export function formatMoney(value) {
  return formatCents(toCents(value));
}
