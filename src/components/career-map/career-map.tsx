"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { PixelSprite } from "@/components/discgolf/pixel-sprite";
import { COLUMN_COUNT, MAP_HEIGHT, type CareerMapLayout } from "@/lib/career-map";
import { cn } from "@/lib/utils";
import { PostStars } from "./post-stars";
import { SPRITE_COLORS, STOP_SPRITES } from "./sprites";
import { StopPanel } from "./stop-panel";
import { Walker } from "./walker";

export function CareerMap({ layout }: { layout: CareerMapLayout }) {
  const { ground, areaPath, ridgePath, stops, stars } = layout;
  const lastIndex = stops.length - 1;
  const [selectedIndex, setSelectedIndex] = useState(lastIndex);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent) => {
    const nextIndex = {
      ArrowLeft: Math.max(0, selectedIndex - 1),
      ArrowRight: Math.min(lastIndex, selectedIndex + 1),
      Home: 0,
      End: lastIndex,
    }[event.key];
    if (nextIndex === undefined) return;

    event.preventDefault();
    setSelectedIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div data-testid="career-map">
      <div className="relative" style={{ height: MAP_HEIGHT }}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${COLUMN_COUNT} ${MAP_HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path d={areaPath} className="fill-muted" />
          <path d={ridgePath} fill="none" className="stroke-primary" strokeWidth={4} vectorEffect="non-scaling-stroke" />
        </svg>

        <PostStars stars={stars} />

        <div role="tablist" aria-label="Career map" onKeyDown={handleKeyDown}>
          {stops.map((stop, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={stop.id}
                ref={(element) => { tabRefs.current[index] = element; }}
                type="button"
                role="tab"
                id={`career-tab-${stop.id}`}
                aria-controls={`career-panel-${stop.id}`}
                aria-selected={isSelected}
                aria-label={`${stop.name}, ${stop.period}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedIndex(index)}
                className="group absolute bottom-0 -translate-x-1/2"
                style={{
                  left: `${((index + 0.5) / stops.length) * 100}%`,
                  width: `${100 / stops.length}%`,
                  height: ground[stop.column] + 48,
                }}
              >
                <svg viewBox="0 0 24 24" className="absolute left-1/2 top-3 h-9 w-9 -translate-x-1/2 transition-transform group-hover:-translate-y-1">
                  <PixelSprite rows={STOP_SPRITES[stop.id]} colors={SPRITE_COLORS} x={0} y={0} />
                </svg>
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-2 text-xs leading-tight",
                    isSelected ? "font-bold text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  <span className="hidden md:block">{stop.name}</span>
                  {stop.mapLabel}
                </span>
              </button>
            );
          })}
        </div>

        <Walker ground={ground} start={0} target={stops[selectedIndex].column} />
      </div>

      <div className="grid pt-4">
        {stops.map((stop, index) => <StopPanel key={stop.id} stop={stop} isSelected={index === selectedIndex} />)}
      </div>
    </div>
  );
}
