"use client";

import { useInView } from "@/hooks/useInView";
import { formatDate, type RatingEntry } from "@/lib/discgolf";
import { ChartTooltip } from "./chart-tooltip";

const TICK_STEP = 20;

export function RatingChart({ history }: { history: RatingEntry[] }) {
  const { ref, isInView } = useInView<HTMLDivElement>();
  const entries = [...history].reverse();
  const ratings = entries.map((entry) => entry.rating);
  const low = Math.floor((Math.min(...ratings) - 1) / TICK_STEP) * TICK_STEP;
  const high = Math.ceil((Math.max(...ratings) + 1) / TICK_STEP) * TICK_STEP;
  const start = Date.parse(entries[0].date);
  const end = Date.parse(entries[entries.length - 1].date);

  const points = entries.map((entry) => ({
    ...entry,
    x: ((Date.parse(entry.date) - start) / (end - start)) * 100,
    y: ((high - entry.rating) / (high - low)) * 100,
  }));
  const linePath = points.map(({ x, y }, index) => (index === 0 ? `M${x} ${y}` : `H${x}V${y}`)).join("");
  const latest = points[points.length - 1];

  return (
    <div
      ref={ref}
      data-in-view={isInView}
      role="img"
      aria-label={`Rating from ${points[0].rating} on ${formatDate(points[0].date)} to ${latest.rating} on ${formatDate(latest.date)}`}
      className="text-xs text-muted-foreground"
    >
      <div className="flex gap-3">
        <div className="flex flex-col justify-between -my-2 text-right">
          {[high, (high + low) / 2, low].map((tick) => <span key={tick}>{tick}</span>)}
        </div>
        <div className="relative flex-1 h-48 sm:h-56 mr-2">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
            <path d="M0 0H100M0 50H100M0 100H100" className="stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <g className="pixel-wipe">
              <path d={`${linePath}V100H0Z`} className="fill-primary/10" />
              <path d={linePath} fill="none" className="stroke-primary" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
          {points.map(({ date, rating, x, y }) => (
            <div key={date} className="group absolute inset-y-0 w-6 -translate-x-1/2" style={{ left: `${x}%` }}>
              <span
                className="pixel-pop absolute left-1/2 w-2.5 h-2.5 -ml-[5px] -mt-[5px] bg-primary group-hover:bg-foreground"
                style={{ top: `${y}%`, animationDelay: `${x * 12}ms` }}
              />
              <ChartTooltip position={x / 100}>{rating} · {formatDate(date)}</ChartTooltip>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-between mt-3 ml-10">
        <span>{formatDate(points[0].date)}</span>
        <span>{formatDate(latest.date)}</span>
      </div>
    </div>
  );
}
