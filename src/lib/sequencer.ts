import { createInstruments, HAT_LEVELS, LOOKAHEAD_SECONDS, SCHEDULER_INTERVAL_MS, VERSE } from "./synthwave";

export const STEP_COUNT = 16;
export const MIN_TEMPO = 60;
export const MAX_TEMPO = 160;
export const CHORD_NAMES = ["F#m", "D", "A", "E"];
export const LEVEL_COUNT = 32;

const PAD_CUTOFF = 1500;
const BASS_CUTOFF = 1300;
const LEAD_CUTOFF = 2600;

/** F# minor pentatonic, which fits every chord in the progression */
const LEAD_PITCHES = ["B5", "A5", "F#5", "E5", "C#5", "B4", "A4", "F#4"];

export type TrackGroup = "lead" | "backing" | "drums";

export interface Track {
  id: string;
  label: string;
  group: TrackGroup;
}

export const TRACKS: Track[] = [
  ...LEAD_PITCHES.map((pitch) => ({ id: pitch, label: pitch, group: "lead" as const })),
  { id: "arp", label: "Arp", group: "backing" },
  { id: "pad", label: "Pad", group: "backing" },
  { id: "bass", label: "Bass", group: "backing" },
  { id: "kick", label: "Kick", group: "drums" },
  { id: "snare", label: "Snare", group: "drums" },
  { id: "hat", label: "Hat", group: "drums" },
];

/** One row per track, one boolean per step */
export type Pattern = boolean[][];

export interface Loop {
  tempo: number;
  pattern: Pattern;
}

export interface Preset {
  name: string;
  tempo: number;
  rows: Record<string, string>;
}

export const PRESETS: Preset[] = [
  {
    name: "Night Drive",
    tempo: 100,
    rows: {
      "F#5": "......x.........",
      E5: "...x......x.....",
      "C#5": "x...........x...",
      B4: "..............x.",
      arp: "xxxxxxxxxxxxxxxx",
      pad: "x...x...x...x...",
      bass: "x.x.x.x.x.x.x.x.",
      kick: "x...x...x...x...",
      snare: "....x.......x...",
      hat: "xxxxxxxxxxxxxxxx",
    },
  },
  {
    name: "Slow Sunset",
    tempo: 76,
    rows: {
      A5: "........x.......",
      "F#5": "x...............",
      E5: "......x.....x...",
      arp: "x..x..x.x..x..x.",
      pad: "x...x...x...x...",
      bass: "x.....x.x.......",
      kick: "x.......x.x.....",
      snare: "....x.......x...",
      hat: "x.x.x.x.x.x.x.x.",
    },
  },
  {
    name: "Arcade",
    tempo: 124,
    rows: {
      B5: "...........x....",
      A5: "......x.......x.",
      "F#5": "...x....x.......",
      "C#5": "x...........x...",
      arp: "x.xxx.xxx.xxx.xx",
      bass: "..x...x...x...x.",
      kick: "x...x...x...x...",
      snare: "....x.......x...",
      hat: "..x...x...x...x.",
    },
  },
  {
    name: "Boss Fight",
    tempo: 150,
    rows: {
      A5: "............x...",
      "F#5": "x..x..x.......x.",
      E5: "........x..x....",
      pad: "x.......x.......",
      bass: "xxxxxxxxxxxxxxxx",
      kick: "x..x..x.x..x..x.",
      snare: "....x.......x..x",
      hat: "x.x.x.x.x.x.x.x.",
    },
  },
];

export function emptyPattern(): Pattern {
  return TRACKS.map(() => Array<boolean>(STEP_COUNT).fill(false));
}

export function presetPattern({ rows }: Preset): Pattern {
  return TRACKS.map(({ id }) => Array.from({ length: STEP_COUNT }, (_, step) => rows[id]?.[step] === "x"));
}

export function setCell(pattern: Pattern, track: number, step: number, isOn: boolean): Pattern {
  return pattern.map((row, index) => (index === track ? row.with(step, isOn) : row));
}

/** Random notes over a steady beat. At most one lead note plays per step, so it still sounds like a melody. */
export function randomPattern(random: () => number = Math.random): Pattern {
  const leadRows = Array.from({ length: STEP_COUNT }, (_, step) =>
    random() < (step % 2 === 0 ? 0.5 : 0.15) ? Math.floor(random() * LEAD_PITCHES.length) : -1
  );
  const chances: Record<string, (step: number) => number> = {
    arp: () => 0.6,
    pad: (step) => (step % 4 === 0 ? 0.8 : 0),
    bass: (step) => (step === 0 ? 1 : step % 2 === 0 ? 0.65 : 0.15),
    kick: (step) => (step % 8 === 0 ? 1 : step % 4 === 0 ? 0.7 : 0.1),
    snare: (step) => (step % 8 === 4 ? 1 : 0.06),
    hat: (step) => (step % 2 === 0 ? 0.85 : 0.4),
  };

  return TRACKS.map(({ id, group }, track) =>
    Array.from({ length: STEP_COUNT }, (_, step) => (group === "lead" ? leadRows[step] === track : random() < chances[id](step)))
  );
}

/** Packs each track into four hex digits, for example `100-0200...` */
export function encodeLoop({ tempo, pattern }: Loop): string {
  const rows = pattern.map((row) => parseInt(row.map(Number).join(""), 2).toString(16).padStart(4, "0"));
  return `${tempo}-${rows.join("")}`;
}

export function decodeLoop(code: string): Loop | null {
  const match = /^(\d{2,3})-([0-9a-f]+)$/.exec(code);
  if (!match) return null;

  const tempo = Number(match[1]);
  const rows = match[2].match(/.{4}/g) ?? [];
  if (tempo < MIN_TEMPO || tempo > MAX_TEMPO || match[2].length !== TRACKS.length * 4) return null;

  return {
    tempo,
    pattern: rows.map((row) => [...parseInt(row, 16).toString(2).padStart(STEP_COUNT, "0")].map((bit) => bit === "1")),
  };
}

export interface Sequencer {
  start(): void;
  stop(): void;
  /** The step being heard right now, counting up across bars, or null when silent */
  position(): number | null;
  /** Fills the array with the current volume of each frequency band, from 0 to 255 */
  readLevels(levels: Uint8Array<ArrayBuffer>): void;
}

/** Loops the pattern over the song's verse chords. Edits and tempo changes apply from the next scheduled step. */
export function createSequencer(getLoop: () => Loop, createContext: () => AudioContext = () => new AudioContext()): Sequencer {
  let ctx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let scheduled: { step: number; time: number }[] = [];

  function start() {
    if (ctx) return;
    const audio = createContext();
    ctx = audio;

    const compressor = audio.createDynamicsCompressor();
    analyser = audio.createAnalyser();
    analyser.fftSize = LEVEL_COUNT * 4;
    compressor.connect(analyser);
    analyser.connect(audio.destination);

    const stepSeconds = () => 60 / getLoop().tempo / 4;
    const { arp, bass, delay, kick, lead, master, noiseHit, pad, snare } = createInstruments(audio, stepSeconds, compressor);

    function scheduleStep(step: number, time: number) {
      const beat = step % STEP_COUNT;
      const chord = VERSE[Math.floor(step / STEP_COUNT) % VERSE.length];
      const play: Record<string, () => void> = {
        arp: () => arp(chord, beat, time, 1),
        pad: () => pad(chord, time, PAD_CUTOFF),
        bass: () => bass(chord, beat, time, BASS_CUTOFF),
        kick: () => kick(time),
        snare: () => snare(time),
        hat: () => noiseHit(time, 0.03, HAT_LEVELS[beat % 4], "highpass", 8000, master),
      };

      getLoop().pattern.forEach((row, index) => {
        if (!row[beat]) return;
        const { id, group } = TRACKS[index];
        if (group === "lead") lead(id, 1, time, LEAD_CUTOFF);
        else play[id]();
      });
    }

    let step = 0;
    let nextStepTime = audio.currentTime + 0.05;
    function schedule() {
      while (nextStepTime < audio.currentTime + LOOKAHEAD_SECONDS) {
        // A dotted eighth note keeps the echoes on the grid at any tempo
        delay.delayTime.value = stepSeconds() * 3;
        scheduleStep(step, nextStepTime);
        scheduled.push({ step, time: nextStepTime });
        step += 1;
        nextStepTime += stepSeconds();
      }
    }
    schedule();
    timer = setInterval(schedule, SCHEDULER_INTERVAL_MS);
  }

  function stop() {
    if (!ctx) return;
    if (timer) clearInterval(timer);
    ctx.close();
    timer = null;
    ctx = null;
    analyser = null;
    scheduled = [];
  }

  function position() {
    if (!ctx) return null;
    const now = ctx.currentTime;
    while (scheduled.length > 1 && scheduled[1].time <= now) scheduled.shift();
    return scheduled.length && scheduled[0].time <= now ? scheduled[0].step : null;
  }

  function readLevels(levels: Uint8Array<ArrayBuffer>) {
    if (analyser) analyser.getByteFrequencyData(levels);
    else levels.fill(0);
  }

  return { start, stop, position, readLevels };
}
