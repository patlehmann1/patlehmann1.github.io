"use client";

import { CHORD_NAMES, STEP_COUNT, TRACKS, type Sequencer } from "@/lib/sequencer";
import { cn } from "@/lib/utils";
import { usePlayhead } from "./use-playhead";

interface PlayheadProps {
  sequencer: Sequencer;
  isPlaying: boolean;
}

/** Rendered inside the step grid, so only this moves on every step instead of the whole grid. */
export function Playhead({ sequencer, isPlaying }: PlayheadProps) {
  const position = usePlayhead(sequencer, isPlaying);
  if (position === null) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none bg-foreground/25 outline outline-2 outline-foreground/60"
      style={{ gridColumn: (position % STEP_COUNT) + 2, gridRow: `1 / ${TRACKS.length + 1}` }}
    />
  );
}

export function ChordDisplay({ sequencer, isPlaying }: PlayheadProps) {
  const position = usePlayhead(sequencer, isPlaying);
  const current = position === null ? -1 : Math.floor(position / STEP_COUNT) % CHORD_NAMES.length;

  return (
    <ol aria-label="Chord progression" className="flex gap-2 text-sm">
      {CHORD_NAMES.map((name, index) => (
        <li
          key={name}
          className={cn("w-12 py-1 text-center border", index === current ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground")}
        >
          {name}
        </li>
      ))}
    </ol>
  );
}
