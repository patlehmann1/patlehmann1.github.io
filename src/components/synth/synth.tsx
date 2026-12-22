"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, RefreshCw, Share2, Square, X } from "@/components/ui/icons/pixel";
import { Button } from "@/components/ui/button";
import { TuiBox } from "@/components/ui/tui-box";
import { releaseAudioFocus, takeAudioFocus } from "@/lib/audio-focus";
import {
  createSequencer, decodeLoop, emptyPattern, encodeLoop, MAX_TEMPO, MIN_TEMPO, presetPattern, PRESETS, randomPattern, setCell,
  type Loop, type Preset,
} from "@/lib/sequencer";
import { tagFilterButtonClasses } from "@/lib/ui-utils";
import { ChordDisplay, Playhead } from "./playhead";
import { StepGrid } from "./step-grid";
import { SynthVisualizer } from "./synth-visualizer";

const COPIED_MESSAGE_MS = 2000;

const presetLoop = (preset: Preset): Loop => ({ tempo: preset.tempo, pattern: presetPattern(preset) });

export function Synth() {
  const [loop, setLoop] = useState(() => presetLoop(PRESETS[0]));
  const [presetName, setPresetName] = useState<string | null>(PRESETS[0].name);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  const loopRef = useRef(loop);
  useEffect(() => { loopRef.current = loop; }, [loop]);
  const [sequencer] = useState(() => createSequencer(() => loopRef.current));
  useEffect(() => () => sequencer.stop(), [sequencer]);

  useEffect(() => {
    function loadFromUrl() {
      const shared = decodeLoop(window.location.hash.slice(1));
      if (!shared) return;
      setLoop(shared);
      setPresetName(null);
    }
    loadFromUrl();
    window.addEventListener("hashchange", loadFromUrl);
    return () => window.removeEventListener("hashchange", loadFromUrl);
  }, []);

  useEffect(() => {
    if (!shareMessage) return;
    const timer = setTimeout(() => setShareMessage(""), COPIED_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [shareMessage]);

  const handleCellChange = useCallback((track: number, step: number, isOn: boolean) => {
    setLoop((current) => ({ ...current, pattern: setCell(current.pattern, track, step, isOn) }));
    setPresetName(null);
  }, []);

  function stop() {
    sequencer.stop();
    releaseAudioFocus();
    setIsPlaying(false);
  }

  function togglePlaying() {
    if (isPlaying) {
      stop();
      return;
    }
    takeAudioFocus(stop);
    sequencer.start();
    setIsPlaying(true);
  }

  function replacePattern(pattern: Loop["pattern"]) {
    setLoop({ ...loop, pattern });
    setPresetName(null);
  }

  async function share() {
    window.history.replaceState(null, "", `#${encodeLoop(loop)}`);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("Link copied");
    } catch {
      setShareMessage("Copy the link from your address bar");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">Synth</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-6">
            Press play, then click squares to build a synthwave loop
          </p>
          <SynthVisualizer sequencer={sequencer} isPlaying={isPlaying} />
        </motion.div>

        <TuiBox title="Sequencer">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-5 mb-6">
            <Button onClick={togglePlaying} className="w-28">
              {isPlaying ? <Square className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
              {isPlaying ? "Stop" : "Play"}
            </Button>
            <label className="flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">Tempo</span>
              <input
                type="range"
                min={MIN_TEMPO}
                max={MAX_TEMPO}
                value={loop.tempo}
                onChange={(event) => setLoop({ ...loop, tempo: Number(event.target.value) })}
                className="w-32 accent-primary"
              />
              <span className="w-16">{loop.tempo} BPM</span>
            </label>
            <ChordDisplay sequencer={sequencer} isPlaying={isPlaying} />
          </div>

          <div role="group" aria-label="Presets" className="flex flex-wrap gap-2 mb-6">
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                aria-pressed={presetName === preset.name}
                onClick={() => {
                  setLoop(presetLoop(preset));
                  setPresetName(preset.name);
                }}
                className={tagFilterButtonClasses(presetName === preset.name)}
              >
                {preset.name}
              </button>
            ))}
          </div>

          <StepGrid pattern={loop.pattern} onChange={handleCellChange}>
            <Playhead sequencer={sequencer} isPlaying={isPlaying} />
          </StepGrid>

          <div className="flex flex-wrap items-center gap-5 mt-6">
            <Button variant="outline" size="sm" onClick={() => replacePattern(randomPattern())}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Random
            </Button>
            <Button variant="outline" size="sm" onClick={() => replacePattern(emptyPattern())}>
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
            <Button variant="outline" size="sm" onClick={share}>
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <span role="status" className="text-sm text-muted-foreground">{shareMessage}</span>
          </div>
        </TuiBox>
      </div>
    </div>
  );
}
