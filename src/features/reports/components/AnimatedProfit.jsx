import { useEffect, useRef, useState } from "react";
import { formatRepairProfit } from "../../../utils/repairProfit.js";

export default function AnimatedProfit({ value }) {
  const [display, setDisplay] = useState(() => Number.isFinite(value) &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : value);
  const current = useRef(display);

  useEffect(() => {
    if (!Number.isFinite(value) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = value;
      setDisplay(value);
      return;
    }

    const initial = Number.isFinite(current.current) && current.current !== value ? current.current : 0;
    const started = performance.now();
    let frame;

    function update(now) {
      const progress = Math.min(1, (now - started) / 420);
      const next = initial + (value - initial) * (1 - (1 - progress) ** 3);
      current.current = next;
      setDisplay(next);
      if (progress < 1) frame = requestAnimationFrame(update);
    }

    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <strong aria-label={formatRepairProfit(value)}>
    <span aria-hidden="true">{formatRepairProfit(Number.isFinite(value) ? display : value)}</span>
  </strong>;
}
