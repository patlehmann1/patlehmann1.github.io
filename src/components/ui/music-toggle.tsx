"use client";

import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "@/components/ui/icons/pixel";
import { Button } from "@/components/ui/button";
import { createSynthwavePlayer, MusicPlayer } from "@/lib/synthwave";
import { releaseAudioFocus, takeAudioFocus } from "@/lib/audio-focus";

export function MusicToggle() {
  const playerRef = useRef<MusicPlayer | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => {
    if (!playerRef.current) return;
    playerRef.current.stop();
    releaseAudioFocus();
  }, []);

  function stop() {
    playerRef.current?.stop();
    releaseAudioFocus();
    setPlaying(false);
  }

  function toggle() {
    if (playing) {
      stop();
      return;
    }
    takeAudioFocus(stop);
    playerRef.current ??= createSynthwavePlayer();
    playerRef.current.start();
    setPlaying(true);
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggle}
      className="w-9 h-9 p-0 border-primary/20 hover:border-primary/40 hover:bg-primary/10"
      aria-label={playing ? "Stop synthwave music" : "Play synthwave music"}
      aria-pressed={playing}
      title={playing ? "Stop synthwave music" : "Play synthwave music"}
    >
      {playing ? <VolumeX className="h-4 w-4 text-primary" /> : <Music className="h-4 w-4 text-primary" />}
    </Button>
  );
}
