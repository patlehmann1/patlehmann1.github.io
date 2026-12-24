"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { PixelSprite } from "./pixel-sprite";

const BASKET = [
  "........#........",
  ".###############.",
  "#ooooooooooooooo#",
  "#ooooooooooooooo#",
  ".###############.",
  ".c..c..c#c..c..c.",
  ".c..c..c#c..c..c.",
  "..c..c.c#c.c..c..",
  "..c..c.c#c.c..c..",
  "..c...cc#cc...c..",
  "...c..cc#cc..c...",
  "...c...c#c...c...",
  "....c..c#c..c....",
  "....cc.c#c.cc....",
  ".....ccc#ccc.....",
  "......cc#cc......",
  "#.......#.......#",
  "#################",
  "#.#.#.#.#.#.#.#.#",
  "#.#.#.#.#.#.#.#.#",
  "#.#.#.#.#.#.#.#.#",
  ".###############.",
  ...Array<string>(12).fill("........#........"),
  ".....#######.....",
];
const DISC = [
  "..ddddd..",
  ".dhhhddd.",
  "ddddddddd",
];
const TREE = [
  "....t....",
  "...ttt...",
  "..ttttt..",
  "...ttt...",
  "..ttttt..",
  ".ttttttt.",
  "..ttttt..",
  ".ttttttt.",
  "ttttttttt",
  "....t....",
  "....t....",
];

const FRAME_MS = 60;
const FLIGHT_FRAMES = 24;
const GROUND_Y = 98;
const BASKET_POSITION = { x: 196, y: GROUND_Y - BASKET.length * 2 };
const TREE_POSITIONS = [30, 70, 100, 146];
const START = { x: 2, y: 70 };
const CHAINS = { x: 192, y: 46 };
const DROP = [{ x: 200, y: 50 }, { x: 204, y: 54 }, { x: 204, y: 58 }];
const ARC_HEIGHT = 48;

const flight = Array.from({ length: FLIGHT_FRAMES }, (_, index) => {
  const progress = index / (FLIGHT_FRAMES - 1);
  return {
    x: Math.round(START.x + (CHAINS.x - START.x) * progress),
    y: Math.round(START.y + (CHAINS.y - START.y) * progress - ARC_HEIGHT * Math.sin(Math.PI * progress)),
  };
});
const frames = [...flight, ...DROP];
const trail = flight.slice(0, -3);

export function DiscFlight() {
  const [throwCount, setThrowCount] = useState(0);

  return (
    <button
      type="button"
      onClick={() => setThrowCount(throwCount + 1)}
      aria-label="Throw the disc again"
      title="Throw again"
      className="block w-full max-w-2xl mx-auto focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-ring"
    >
      <svg key={throwCount} viewBox="0 0 240 102" className={cn("w-full", throwCount > 0 && "disc-thrown")} shapeRendering="crispEdges" aria-hidden="true">
        {TREE_POSITIONS.map((x) => (
          <PixelSprite key={x} rows={TREE} colors={{ t: "fill-foreground/15" }} x={x} y={GROUND_Y - TREE.length * 3} pixelSize={3} />
        ))}
        <path d={`M0 ${GROUND_Y + 1}H240`} className="stroke-foreground/40" strokeWidth={2} strokeDasharray="4 4" />

        <g className="fill-primary/40">
          {trail.map(({ x, y }, index) => index % 2 === 0 && (
            <rect key={index} x={x + 8} y={y + 2} width={2} height={2} className="disc-trail" style={{ animationDelay: `${index * FRAME_MS}ms` }} />
          ))}
        </g>

        <g className="basket-chains" style={{ animationDelay: `${FLIGHT_FRAMES * FRAME_MS}ms` }}>
          <PixelSprite rows={BASKET} colors={{ c: "fill-foreground/40" }} {...BASKET_POSITION} />
        </g>
        <g>
          {frames.map(({ x, y }, index) => (
            <g key={index} className="disc-frame" style={{ animationDelay: `${index * FRAME_MS}ms` }}>
              <PixelSprite rows={DISC} colors={{ d: "fill-primary", h: "fill-primary-foreground/60" }} x={x} y={y} />
            </g>
          ))}
        </g>
        <PixelSprite rows={BASKET} colors={{ "#": "fill-foreground", o: "fill-primary" }} {...BASKET_POSITION} />
      </svg>
    </button>
  );
}
