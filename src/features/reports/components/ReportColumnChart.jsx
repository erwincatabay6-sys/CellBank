import { useEffect } from "react";

import { formatRepairProfit } from "../../../utils/repairProfit.js";
import ReportChartData from "./ReportChartData.jsx";
import useReportChartWidth from "../utils/useReportChartWidth.js";
import "./ReportColumnChart.css";

const axisFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  notation: "compact",
  maximumFractionDigits: 1,
});

export default function ReportColumnChart({ data, ariaLabel, selectedKey, onSelect }) {
  if (data.length === 0) {
    return (
      <div className="report-chart-empty">
        No months are available for the selected period.
      </div>
    );
  }

  return <ColumnPlot data={data} ariaLabel={ariaLabel} selectedKey={selectedKey} onSelect={onSelect} />;
}

function ColumnPlot({ data, ariaLabel, selectedKey, onSelect }) {
  const selectable = Boolean(onSelect);
  const minSlotWidth = selectable ? 54 : data.some((item) => item.label.length > 3) ? 67 : 44;
  const { ref, width } = useReportChartWidth(Math.max(270, data.length * minSlotWidth + 73));
  const height = 215;
  const padding = { top: 24, right: 10, bottom: 33, left: 61 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const { min, max } = data.reduce(({ min, max }, { value }) => (
    Number.isFinite(value)
      ? { min: Math.min(min, value), max: Math.max(max, value) }
      : { min, max }
  ), { min: 0, max: 0 });

  const paddedRange = Math.max((max - min) * 1.2, 100);
  const magnitude = 10 ** Math.floor(Math.log10(paddedRange / 4));
  const step = Math.ceil(paddedRange / 4 / magnitude) * magnitude;
  const firstTick = -Math.ceil(-min * 1.15 / step);
  const lastTick = Math.max(firstTick + 4, Math.ceil(max * 1.15 / step));
  const yAt = (value) => padding.top + (lastTick - value / step) * plotHeight / (lastTick - firstTick);
  const baseline = yAt(0);
  const slotWidth = plotWidth / data.length;
  const barWidth = Math.min(slotWidth * 0.6, 65);

  useEffect(() => {
    const wrapper = ref.current;
    const selected = wrapper?.querySelector('[aria-pressed="true"]');
    if (!selected) return;
    const { left, right } = selected.getBoundingClientRect();
    const bounds = wrapper.getBoundingClientRect();
    if (left < bounds.left) wrapper.scrollLeft -= bounds.left - left;
    else if (right > bounds.right) wrapper.scrollLeft += right - bounds.right;
  }, [ref, selectedKey, width]);

  return (
    <>
      <div
        ref={ref}
        className="report-column-chart-wrapper"
        role="region"
        aria-label={ariaLabel}
        tabIndex={selectable ? undefined : 0}
      >
        <svg
          className="report-column-chart"
          viewBox={`0 0 ${width} ${height}`}
          style={{ width }}
          aria-hidden={!selectable}
        >
          {Array.from({ length: lastTick - firstTick + 1 }, (_, index) => {
            const value = step * (firstTick + index);
            const y = yAt(value);

            return (
              <g key={index} aria-hidden="true">
                <line className="report-chart-grid-line"
                  x1={padding.left} x2={width - padding.right} y1={y} y2={y} />
                <text className="report-chart-axis-label"
                  x={padding.left - 12} y={y + 4} textAnchor="end">
                  {axisFormatter.format(value)}
                </text>
              </g>
            );
          })}

          {data.map((item, index) => {
            const centerX = padding.left + slotWidth * (index + 0.5);
            const known = Number.isFinite(item.value);
            const y = known ? yAt(item.value) : baseline;
            const formatted = formatRepairProfit(item.value);
            const label = `${item.fullLabel ?? item.label}: ${formatted}`;
            const selected = selectable && selectedKey === item.key;

            return (
              <g key={item.key}
                className={selectable ? "report-chart-day" : undefined}
                role={selectable ? "button" : undefined}
                tabIndex={selectable ? 0 : undefined}
                aria-label={selectable ? label : undefined}
                aria-pressed={selectable ? selected : undefined}
                onClick={selectable ? () => onSelect(item.key) : undefined}
                onKeyDown={selectable ? (event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(item.key);
                  }
                } : undefined}>
                <title>{label}</title>
                {selectable && (
                  <rect className="report-chart-day-target"
                    x={centerX - slotWidth / 2 + 1} y={1}
                    width={slotWidth - 2} height={height - 2} rx={4} />
                )}
                {known && item.value !== 0 && (
                  <>
                    <rect className="report-column-bar" x={centerX - barWidth / 2}
                      y={Math.min(y, baseline)} width={barWidth} height={Math.abs(baseline - y)} rx={4} />
                    <text className="report-column-value" x={centerX}
                      y={item.value > 0 ? y - 9 : y + 13} textAnchor="middle">
                      {selectable && formatted.length <= 9 ? formatted : axisFormatter.format(item.value)}
                    </text>
                  </>
                )}
                {selectable && known && item.value === 0 && (
                  <circle className="report-chart-zero" cx={centerX} cy={baseline} r={2.5} />
                )}
                {selectable && !known && (
                  <text className="report-chart-x-label" x={centerX} y={baseline - 6} textAnchor="middle">N/A</text>
                )}
                {selected && (
                  <rect className="report-chart-day-selection" x={centerX - 25}
                    y={height - 28} width={50} height={20} rx={8} />
                )}
                <text className="report-chart-x-label" x={centerX} y={height - 14} textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}

          <line className="report-chart-axis-line" aria-hidden="true"
            x1={padding.left} x2={width - padding.right} y1={baseline} y2={baseline} />
        </svg>
      </div>
      {!selectable && (
        <ReportChartData data={data} label={ariaLabel} valueLabel="Payments received"
          formatValue={formatRepairProfit} />
      )}
    </>
  );
}
