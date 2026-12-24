import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shows while the parent `group` is hovered. Position is 0 to 1 across the chart, so edge tooltips stay inside it. */
export function ChartTooltip({ position, children }: { position: number; children: ReactNode }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute top-0 z-10 hidden group-hover:block whitespace-nowrap bg-popover text-popover-foreground border border-foreground/40 px-2 py-1 text-xs",
        position < 0.25 ? "left-0" : position > 0.75 ? "right-0" : "left-1/2 -translate-x-1/2"
      )}
    >
      {children}
    </span>
  );
}
