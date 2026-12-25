import Link from "next/link";
import type { MapStop } from "@/lib/career-map";
import { cn } from "@/lib/utils";

interface StopPanelProps {
  stop: MapStop;
  isSelected: boolean;
}

/** Every panel shares one grid cell, so the hero keeps the same height whichever stop is selected. */
export function StopPanel({ stop, isSelected }: StopPanelProps) {
  return (
    <div
      role="tabpanel"
      id={`career-panel-${stop.id}`}
      aria-labelledby={`career-tab-${stop.id}`}
      className={cn("[grid-area:1/1] grid gap-2 lg:grid-cols-[2fr_3fr] lg:gap-12", !isSelected && "invisible")}
    >
      <div>
        <h2 className="text-base text-primary">{stop.name}</h2>
        <p className="text-sm text-muted-foreground">{stop.role} &middot; {stop.period}</p>
      </div>
      <div className="space-y-2">
        <p className="text-sm sm:text-base leading-relaxed">{stop.story}</p>
        <ul aria-label={`Skills from ${stop.name}`} className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {stop.skills.map((skill) => <li key={skill} className="border border-border bg-muted px-2 py-0.5">{skill}</li>)}
          <li className="px-1">
            <Link href={`/blog/${stop.postSlug}`} className="inline-block py-1 text-primary underline underline-offset-4 hover:text-foreground">
              Read the Story<span className="sr-only"> about {stop.name}</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
