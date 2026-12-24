"use client";

import { useInView } from "@/hooks/useInView";
import { formatNumber, type DiscGolfSeason } from "@/lib/discgolf";

const METRICS = [
  { key: "events", label: "Events" },
  { key: "points", label: "Points" },
] as const;

export function SeasonCharts({ seasons }: { seasons: DiscGolfSeason[] }) {
  const { ref, isInView } = useInView<HTMLDivElement>();
  const years = [...new Set(seasons.map((season) => season.year))].sort((a, b) => a - b);

  return (
    <div ref={ref} data-in-view={isInView} className="grid grid-cols-1 sm:grid-cols-2 gap-8">
      {METRICS.map(({ key, label }) => {
        const totals = years.map((year) =>
          seasons.filter((season) => season.year === year).reduce((total, season) => total + (season[key] ?? 0), 0)
        );
        const highest = Math.max(...totals, 1);

        return (
          <div key={key}>
            <h5 className="mb-3 text-base font-semibold">{label} by Season</h5>
            <dl className="space-y-3 text-sm">
              {years.map((year, index) => (
                <div key={year} className="flex items-center gap-3">
                  <dt className="text-muted-foreground">{year}</dt>
                  <dd className="flex flex-1 items-center gap-2">
                    <span className="flex-1 bg-foreground/10">
                      <span
                        className="pixel-grow-x block h-5 bg-primary"
                        style={{ width: `${(totals[index] / highest) * 100}%`, animationDelay: `${index * 100}ms` }}
                      />
                    </span>
                    <span className="w-14 text-right">{formatNumber(totals[index])}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </div>
  );
}
