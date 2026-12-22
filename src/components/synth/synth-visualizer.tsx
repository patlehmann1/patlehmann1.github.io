"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { LEVEL_COUNT, type Sequencer } from "@/lib/sequencer";

const WIDTH = 192;
const HEIGHT = 80;
const HORIZON = 52;
const SUN_RADIUS = 36;
const BUILDING_WIDTH = WIDTH / LEVEL_COUNT;
const MAX_GROWTH = 34;
const ROAD_LINES = 6;
const SKYLINE = [4, 7, 5, 10, 6, 12, 8, 5, 9, 14, 7, 11, 6, 9, 5, 8, 6, 10, 7, 13, 9, 5, 11, 8, 15, 6, 9, 12, 5, 8, 6, 4];

function drawScene(canvas: CanvasRenderingContext2D, levels: Uint8Array, roadOffset: number) {
  const styles = getComputedStyle(canvas.canvas);
  const primary = `hsl(${styles.getPropertyValue("--primary")})`;
  const foreground = `hsl(${styles.getPropertyValue("--foreground")})`;
  canvas.clearRect(0, 0, WIDTH, HEIGHT);

  canvas.fillStyle = primary;
  for (let y = HORIZON - SUN_RADIUS; y < HORIZON; y++) {
    const height = HORIZON - y;
    const isGap = height < 24 && height % 6 < 3 - height / 10;
    if (isGap) continue;
    const halfWidth = Math.round(Math.sqrt(SUN_RADIUS ** 2 - height ** 2));
    canvas.fillRect(WIDTH / 2 - halfWidth, y, halfWidth * 2, 1);
  }

  canvas.fillStyle = foreground;
  SKYLINE.forEach((base, index) => {
    const height = base + Math.round((levels[index] / 255) * MAX_GROWTH);
    canvas.fillRect(index * BUILDING_WIDTH, HORIZON - height, BUILDING_WIDTH - 1, height);
  });

  canvas.fillStyle = primary;
  canvas.fillRect(0, HORIZON, WIDTH, 1);
  for (let line = 0; line < ROAD_LINES; line++) {
    const depth = (line + roadOffset) / ROAD_LINES;
    canvas.fillRect(0, HORIZON + Math.round(depth ** 2 * (HEIGHT - HORIZON)), WIDTH, 1);
  }
  for (let y = HORIZON; y < HEIGHT; y++) {
    const spread = 6 + (y - HORIZON) * 1.2;
    for (let line = -16; line <= 16; line++) canvas.fillRect(Math.round(WIDTH / 2 + line * spread), y, 1, 1);
  }
}

interface SynthVisualizerProps {
  sequencer: Sequencer;
  isPlaying: boolean;
}

export function SynthVisualizer({ sequencer, isPlaying }: SynthVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { theme, systemTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current?.getContext("2d");
    if (!canvas) return;

    const levels = new Uint8Array(LEVEL_COUNT * 2);
    // The theme class is applied to <html> after this effect runs, so the first draw waits a frame
    let frame = requestAnimationFrame(function draw(now) {
      const isMoving = isPlaying && !prefersReducedMotion;
      if (isMoving) sequencer.readLevels(levels);
      drawScene(canvas, levels, isMoving ? (now / 600) % 1 : 0);
      if (isMoving) frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [sequencer, isPlaying, prefersReducedMotion, theme, systemTheme]);

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      className="block w-full max-w-2xl mx-auto [image-rendering:pixelated]"
    />
  );
}
