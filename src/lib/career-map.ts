import type { CareerStop } from "@/content/career";

export const MAP_HEIGHT = 200;
export const COLUMN_COUNT = 125;

export interface MapStop extends CareerStop {
  column: number;
}

export interface MapStar {
  slug: string;
  title: string;
  /** Percentage across the map. */
  x: number;
  /** Pixels from the top of the map. */
  y: number;
}

export interface CareerMapLayout {
  /** Ground height in pixels for each column, left to right. */
  ground: number[];
  areaPath: string;
  ridgePath: string;
  stops: MapStop[];
  stars: MapStar[];
}
