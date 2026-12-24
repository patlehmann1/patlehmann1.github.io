"use client";

import { useInView } from "@/hooks/useInView";
import { formatNumber, type DiscGolfField } from "@/lib/discgolf";
import { cn } from "@/lib/utils";
import { ChartTooltip } from "./chart-tooltip";

const LOW_TAIL_SHARE = 0.01;

/** Combines the lowest-rated 1% of players into one bin, so a few outliers don't squash the rest of the chart. */
function foldLowTail({ bins, binSize, players }: DiscGolfField) {
  let tailCount = 0;
  let index = 0;
  while (tailCount + bins[index].count < players * LOW_TAIL_SHARE) tailCount += bins[index++].count;

  const visible = bins.slice(index).map((bin) => ({ ...bin, label: `${bin.min}-${bin.min + binSize - 1}` }));
  const cutoff = visible[0].min;
  return tailCount ? [{ min: 0, count: tailCount, label: `Under ${cutoff}` }, ...visible] : visible;
}

export function FieldChart({ field }: { field: DiscGolfField }) {
  const { ref, isInView } = useInView<HTMLDivElement>();
  const { rating } = field;
  const bins = foldLowTail(field);
  const tallest = Math.max(...bins.map((bin) => bin.count));
  const percentile = Math.round((field.lowerRated / field.players) * 100);
  const summary = `Rated higher than ${percentile}% of ${formatNumber(field.players)} US ${field.division} players in ${field.year}`;

  return (
    <div ref={ref} data-in-view={isInView}>
      <p className="mb-6 text-body text-muted-foreground">{summary}.</p>
      <div role="img" aria-label={`Histogram of player ratings. ${summary}.`} className="text-xs text-muted-foreground">
        <div className="flex items-stretch h-48 sm:h-56 border-b border-foreground/40">
          {bins.map(({ min, count, label }, index) => {
            const isMine = rating >= min && rating < (bins[index + 1]?.min ?? Infinity);
            return (
              <div key={min} className="group relative flex-1 flex flex-col justify-end px-px pt-8">
                {isMine && <span className="absolute top-0 left-1/2 -translate-x-1/2 text-primary font-semibold group-hover:hidden">Me</span>}
                <div
                  className={cn("pixel-grow-y", isMine ? "bg-primary" : "bg-foreground/25 group-hover:bg-foreground/50")}
                  style={{ height: `${(count / tallest) * 100}%`, animationDelay: `${index * 30}ms` }}
                />
                <ChartTooltip position={index / bins.length}>
                  {label}: {formatNumber(count)} {count === 1 ? "player" : "players"}
                </ChartTooltip>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-2">
          <span>{bins[0].min || bins[0].label}</span>
          <span>Player rating</span>
          <span>{bins[bins.length - 1].min + field.binSize}</span>
        </div>
      </div>
    </div>
  );
}
