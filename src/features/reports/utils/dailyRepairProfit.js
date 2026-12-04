const DAY_MS = 86_400_000;
const DAYS_PER_CHART = 10;

const manilaFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Manila",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "UTC",
  dateStyle: "medium",
});

const dayLabelFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
});

export function getManilaDate() {
  const { year, month, day } = Object.fromEntries(
    manilaFormatter.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  return `${year}-${month}-${day}`;
}

export function formatReportDate(date) {
  return dateFormatter.format(new Date(`${date}T00:00:00Z`));
}

export function buildDailyProfitChart(daysByDate, selectedDate, startDate, endDate) {
  const dates = [...daysByDate.keys()].sort();
  const earliest = startDate || (dates[0] < selectedDate ? dates[0] : selectedDate);
  const latest = endDate || (dates.at(-1) > selectedDate ? dates.at(-1) : selectedDate);
  const toDay = (date) => Date.parse(`${date}T00:00:00Z`) / DAY_MS;
  const toDate = (day) => new Date(day * DAY_MS).toISOString().slice(0, 10);

  const min = toDay(earliest);
  const max = toDay(latest);
  const last = max - Math.floor((max - toDay(selectedDate)) / DAYS_PER_CHART) * DAYS_PER_CHART;
  const first = Math.max(min, last - DAYS_PER_CHART + 1);
  const data = [];

  for (let day = first; day <= last; day += 1) {
    const key = toDate(day);
    data.push({
      key,
      label: dayLabelFormatter.format(new Date(day * DAY_MS)),
      fullLabel: formatReportDate(key),
      value: daysByDate.has(key) ? daysByDate.get(key).summary?.repairProfit : 0,
    });
  }

  return {
    data,
    previousDate: min < first ? toDate(first - 1) : null,
    nextDate: last < max ? toDate(last + 1) : null,
  };
}

export function groupDailyRepairs(repairs) {
  const groups = new Map();

  for (const repair of repairs) {
    const { technicianId, technicianName, repairProfit } = repair;
    if (!groups.has(technicianId)) {
      groups.set(technicianId, {
        id: technicianId,
        name: technicianId == null ? "Unassigned" : technicianName,
        repairs: [],
        knownCount: 0,
        subtotalCentavos: 0,
      });
    }

    const group = groups.get(technicianId);
    group.repairs.push(repair);
    if (Number.isFinite(repairProfit)) {
      group.knownCount += 1;
      group.subtotalCentavos += Math.sign(repairProfit) * Math.round(Math.abs(repairProfit) * 100);
    }
  }

  return Array.from(groups.values(), (group) => ({
    ...group,
    subtotal: group.knownCount ? group.subtotalCentavos / 100 : null,
    missingCount: group.repairs.length - group.knownCount,
  }));
}
