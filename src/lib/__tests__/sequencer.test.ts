import {
  createSequencer, decodeLoop, emptyPattern, encodeLoop, LEVEL_COUNT, presetPattern, PRESETS, randomPattern, setCell, STEP_COUNT, TRACKS, type Loop,
} from "../sequencer";
import { fakeContext } from "../test-utils/fake-audio-context";

const trackIndex = (id: string) => TRACKS.findIndex((track) => track.id === id);

describe("PRESETS", () => {
  it.each(PRESETS)("$name only uses real tracks and 16 steps", ({ rows }) => {
    for (const [id, steps] of Object.entries(rows)) {
      expect(trackIndex(id)).toBeGreaterThanOrEqual(0);
      expect(steps).toMatch(/^[x.]{16}$/);
    }
  });
});

describe("share codes", () => {
  it.each(PRESETS)("round-trips $name", (preset) => {
    const loop = { tempo: preset.tempo, pattern: presetPattern(preset) };
    expect(decodeLoop(encodeLoop(loop))).toEqual(loop);
  });

  it.each(["", "about", "100-zz", "100-ffff", `20-${"0".repeat(56)}`, `999-${"0".repeat(56)}`])("rejects %p", (code) => {
    expect(decodeLoop(code)).toBeNull();
  });
});

describe("randomPattern", () => {
  it("plays at most one lead note per step and keeps the backbeat", () => {
    const pattern = randomPattern();
    for (let step = 0; step < STEP_COUNT; step++) {
      const leads = TRACKS.filter(({ group }, track) => group === "lead" && pattern[track][step]);
      expect(leads.length).toBeLessThanOrEqual(1);
    }
    expect(pattern[trackIndex("kick")][0]).toBe(true);
    expect(pattern[trackIndex("snare")][4]).toBe(true);
  });
});

describe("createSequencer", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function setup(loop: Loop) {
    const fake = fakeContext();
    const sequencer = createSequencer(() => loop, () => fake.ctx as unknown as AudioContext);
    const advanceTo = (seconds: number) => {
      while (fake.ctx.currentTime < seconds) {
        fake.ctx.currentTime += 0.025;
        jest.advanceTimersByTime(25);
      }
    };
    return { ...fake, sequencer, advanceTo };
  }

  it("plays only the steps that are on", () => {
    const { noiseSources, sequencer, advanceTo } = setup({ tempo: 150, pattern: setCell(emptyPattern(), trackIndex("hat"), 2, true) });
    sequencer.start();
    advanceTo(1.5);
    expect(noiseSources).toHaveLength(1);
    expect(noiseSources[0].start.mock.calls[0][0]).toBeCloseTo(0.25);
  });

  it("plays every track", () => {
    const { oscillators, noiseSources, sequencer, advanceTo } = setup({ tempo: 150, pattern: emptyPattern().map((row) => row.map(() => true)) });
    sequencer.start();
    advanceTo(1);
    expect(new Set(oscillators.map((osc) => osc.type))).toEqual(new Set(["", "sawtooth", "square", "sine", "triangle"]));
    expect(noiseSources.length).toBeGreaterThan(0);
  });

  it("reports the step being heard, not the one being scheduled", () => {
    const { sequencer, advanceTo } = setup({ tempo: 150, pattern: emptyPattern() });
    expect(sequencer.position()).toBeNull();
    sequencer.start();
    expect(sequencer.position()).toBeNull();
    advanceTo(0.06);
    expect(sequencer.position()).toBe(0);
    advanceTo(1.7);
    expect(sequencer.position()).toBe(16);
  });

  it("reads levels only while playing, and stops cleanly", () => {
    const { ctx, sequencer } = setup({ tempo: 100, pattern: emptyPattern() });
    const levels = new Uint8Array(LEVEL_COUNT);
    sequencer.stop();
    sequencer.start();
    sequencer.start();
    sequencer.readLevels(levels);
    expect(levels[0]).toBe(128);
    sequencer.stop();
    sequencer.readLevels(levels);
    expect(levels[0]).toBe(0);
    expect(ctx.close).toHaveBeenCalledTimes(1);
  });
});
