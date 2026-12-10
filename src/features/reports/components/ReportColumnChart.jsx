import { useEffect } from "react";

import { formatRepairProfit } from "../../../utils/repairProfit.js";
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
  const minSlotWidth = selectable ? 54 : data.some((item) => item.label.length > 3) ? 67 : 38;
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
    <div
      ref={ref}
      className="report-column-chart-wrapper"
      role="region"
      aria-label={ariaLabel}
      tabIndex={selectable ? undefined : 0}
    >
      <div className={`report-plot ${selectable ? "report-profit-plot" : "report-payment-plot"}`}
        style={{ width, height }}>
        {Array.from({ length: lastTick - firstTick + 1 }, (_, index) => {
          const value = step * (firstTick + index);
          return (
            <div key={index} className={`plot-gridline ${value === 0 ? "plot-zero-axis" : ""}`}
              aria-hidden="true" style={{ left: padding.left, width: plotWidth, top: yAt(value) }}>
              <span>{axisFormatter.format(value)}</span>
            </div>
          );
        })}
        {data.map((item, index) => {
          const known = Number.isFinite(item.value);
          const y = known ? yAt(item.value) : baseline;
          const negative = known && item.value < 0;
          const selected = selectable && selectedKey === item.key;
          const formatted = known ? formatRepairProfit(item.value) : "Unavailable";
          const label = `${item.fullLabel ?? item.label}: ${formatted}`;
          const Slot = selectable ? "button" : "div";

          return (
            <Slot key={item.key} className="plot-column-slot"
              type={selectable ? "button" : undefined}
              role={selectable ? undefined : "img"}
              tabIndex={selectable ? undefined : 0}
              style={{ left: padding.left + index * slotWidth, width: slotWidth }}
              aria-label={label} aria-pressed={selectable ? selected : undefined}
              title={label} onClick={selectable ? () => onSelect(item.key) : undefined}>
              {known && item.value !== 0 && (
                <>
                  <span aria-hidden="true" className={`plot-column ${negative ? "plot-column-negative" : ""}`}
                    style={{ top: Math.min(y, baseline), width: barWidth, height: Math.abs(y - baseline) }} />
                  <span aria-hidden="true" className="plot-column-value" style={{ top: negative ? y + 2 : y - 18 }}>
                    {formatted.length * 6 <= slotWidth - 3 ? formatted : axisFormatter.format(item.value)}
                  </span>
                </>
              )}
              {selectable && known && item.value === 0 && (
                <span aria-hidden="true" className="plot-column-zero" style={{ top: baseline - 2 }} />
              )}
              {selectable && !known && (
                <span aria-hidden="true" className="plot-column-value plot-unknown" style={{ top: baseline - 17 }}>N/A</span>
              )}
              <span aria-hidden="true" className={`plot-x-label ${selected ? "plot-selected-day" : ""}`}>
                {item.label}
              </span>
            </Slot>
          );
        })}
      </div>
    </div>
  );
}
