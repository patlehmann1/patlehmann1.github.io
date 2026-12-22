"use client";

import { useEffect, useState } from "react";
import type { Sequencer } from "@/lib/sequencer";

export function usePlayhead(sequencer: Sequencer, isPlaying: boolean): number | null {
  const [position, setPosition] = useState<number | null>(null);

  useEffect(() => {
    if (!isPlaying) return;

    let frame = requestAnimationFrame(function update() {
      setPosition(sequencer.position());
      frame = requestAnimationFrame(update);
    });
    return () => {
      cancelAnimationFrame(frame);
      setPosition(null);
    };
  }, [sequencer, isPlaying]);

  return position;
}
