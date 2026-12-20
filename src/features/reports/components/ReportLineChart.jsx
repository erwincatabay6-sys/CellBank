import { memo } from "react";
import useReportChartWidth from "../utils/useReportChartWidth.js";

function formatCount(value) {
  return value.toLocaleString();
}

function ReportLineChart({ data, ariaLabel }) {
  if (data.length === 0) {
    return (
      <div className="report-chart-empty">
        No data is available for the selected period.
      </div>
    );
  }

  return <LinePlot data={data} ariaLabel={ariaLabel} />;
}

function LinePlot({ data, ariaLabel }) {
  const { ref, width } = useReportChartWidth(Math.max(270, 90 + (data.length - 1) * 72));
  const height = 214;
  const padding = { top: 25, right: 35, bottom: 40, left: 43 };

  const plotWidth = width - padding.left - padding.right;

  const plotHeight = height - padding.top - padding.bottom;
  const baseline = padding.top + plotHeight;

  const maxValue = Math.max(...data.map((item) => item.value), 1);

  const yMax = Math.max(Math.ceil(maxValue / 4) * 4, 4);

  const points = data.map((item, index) => {
    const x =
      data.length === 1
        ? padding.left + plotWidth / 2
        : padding.left + (index / (data.length - 1)) * plotWidth;

    const y = baseline - (item.value / yMax) * plotHeight;

    return {
      ...item,
      x,
      y,
    };
  });

  const trendRuns = [];
  for (const point of points) {
    const [year, month] = point.key.split("-").map(Number);
    const monthIndex = year * 12 + month;
    const current = trendRuns.at(-1);
    if (current && monthIndex === current.lastMonth + 1) {
      current.points.push(point);
      current.lastMonth = monthIndex;
    } else {
      trendRuns.push({ lastMonth: monthIndex, points: [point] });
    }
  }

  return (
    <div ref={ref} className="report-line-chart-wrapper"
      role="region" aria-label={ariaLabel} tabIndex={0}>
      <div className="report-plot" style={{ width, height }}>
        {[0, 1, 2, 3, 4].map((tick) => {
          const top = baseline - tick * plotHeight / 4;
          return (
            <div key={tick} className={`plot-gridline ${tick === 0 ? "plot-zero-axis" : ""}`}
              aria-hidden="true" style={{ left: padding.left, width: plotWidth, top }}>
              <span>{formatCount(yMax * tick / 4)}</span>
            </div>
          );
        })}
        <div className="report-trend-reveal" aria-hidden="true">
          {trendRuns.filter((run) => run.points.length > 1).map(({ points: run }) => {
            const area = [
              ...run.map(({ x, y }) => `${x}px ${y}px`),
              `${run.at(-1).x}px ${baseline}px`,
              `${run[0].x}px ${baseline}px`,
            ].join(", ");

            return <div key={run[0].key}>
              <div className="report-trend-area"
                style={{ clipPath: `polygon(${area})`, backgroundSize: `100% ${baseline}px` }} />
              {run.slice(1).map((point, index) => {
                const from = run[index];
                const dx = point.x - from.x;
                const dy = point.y - from.y;
                return <span key={point.key} className="report-trend-segment"
                  style={{ left: from.x, top: from.y, width: Math.hypot(dx, dy),
                    transform: `rotate(${Math.atan2(dy, dx)}rad)` }} />;
              })}
            </div>;
          })}
        </div>
        {points.map((point) => (
          <div key={point.key ?? point.label} className="plot-trend-point" role="img" tabIndex={0}
            aria-label={`${point.label}: ${formatCount(point.value)} repairs`}
            style={{ left: point.x, top: point.y }}>
            <span aria-hidden="true" className="plot-point-value">{formatCount(point.value)}</span>
            <span aria-hidden="true" className="plot-x-label" style={{ top: baseline - point.y + 14 }}>
              {point.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(ReportLineChart);
