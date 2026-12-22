"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { STEP_COUNT, TRACKS, type Pattern, type TrackGroup } from "@/lib/sequencer";
import { cn } from "@/lib/utils";

interface StepGridProps {
  pattern: Pattern;
  onChange: (track: number, step: number, isOn: boolean) => void;
  children?: ReactNode;
}

const ON_CLASSES: Record<TrackGroup, string> = {
  lead: "bg-primary",
  backing: "bg-primary/60",
  drums: "bg-foreground/70",
};

const ARROWS: Record<string, [track: number, step: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/**
 * Click or tap to toggle a step, or drag with a mouse to paint several.
 * The grid is a single tab stop, and the arrow keys move between steps.
 */
export function StepGrid({ pattern, onChange, children }: StepGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const paintValue = useRef<boolean | null>(null);
  const isMousePress = useRef(false);
  const [focused, setFocused] = useState({ track: 0, step: 0 });

  useEffect(() => {
    const stopPainting = () => { paintValue.current = null; };
    window.addEventListener("pointerup", stopPainting);
    return () => window.removeEventListener("pointerup", stopPainting);
  }, []);

  function handleKeyDown(event: KeyboardEvent) {
    const move = ARROWS[event.key];
    if (!move) return;
    event.preventDefault();
    const track = (focused.track + move[0] + TRACKS.length) % TRACKS.length;
    const step = (focused.step + move[1] + STEP_COUNT) % STEP_COUNT;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${track}-${step}"]`)?.focus();
  }

  function handlePointerDown(event: PointerEvent, track: number, step: number) {
    isMousePress.current = event.pointerType === "mouse" && event.button === 0;
    if (!isMousePress.current) return;
    paintValue.current = !pattern[track][step];
    onChange(track, step, paintValue.current);
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div
        ref={gridRef}
        role="group"
        aria-label="Step sequencer"
        onKeyDown={handleKeyDown}
        className="grid gap-1 p-1 select-none"
        style={{ gridTemplateColumns: `3.5rem repeat(${STEP_COUNT}, minmax(1.75rem, 1fr))` }}
      >
        {TRACKS.map(({ id, label, group }, track) => (
          <div key={id} role="group" aria-label={label} className="contents">
            <span
              aria-hidden="true"
              className="sticky left-0 z-10 flex items-center bg-background text-xs text-muted-foreground"
              style={{ gridColumn: 1, gridRow: track + 1 }}
            >
              {label}
            </span>
            {pattern[track].map((isOn, step) => (
              <button
                key={step}
                type="button"
                data-cell={`${track}-${step}`}
                aria-label={`${label}, step ${step + 1}`}
                aria-pressed={isOn}
                tabIndex={focused.track === track && focused.step === step ? 0 : -1}
                onFocus={() => setFocused({ track, step })}
                onPointerDown={(event) => handlePointerDown(event, track, step)}
                onPointerEnter={() => {
                  if (paintValue.current !== null) onChange(track, step, paintValue.current);
                }}
                onClick={(event) => {
                  // Safari can report taps as mouse clicks, so this trusts pointerdown instead. Keyboard clicks have no detail.
                  const isAlreadyHandled = isMousePress.current && event.detail > 0;
                  if (!isAlreadyHandled) onChange(track, step, !isOn);
                }}
                className={cn(
                  "h-7 focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-ring",
                  isOn ? ON_CLASSES[group] : Math.floor(step / 4) % 2 === 0 ? "bg-foreground/15 hover:bg-foreground/25" : "bg-foreground/5 hover:bg-foreground/25"
                )}
                style={{ gridColumn: step + 2, gridRow: track + 1 }}
              />
            ))}
          </div>
        ))}
        {children}
      </div>
    </div>
  );
}
