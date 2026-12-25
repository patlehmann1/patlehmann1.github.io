import { forceCollide, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import { scaleLinear, scaleTime } from "d3-scale";
import { area, curveStepAfter, line } from "d3-shape";
import type { CareerStop } from "@/content/career";
import { COLUMN_COUNT, MAP_HEIGHT, type CareerMapLayout, type MapStar } from "./career-map";
import type { BlogPost } from "./types";

const PIXEL = 4;
const GROUND_LOW = 52;
const GROUND_HIGH = 112;
/** Fraction of a stop's width on either side of its center that stays flat, so the sprite and walker share level ground. */
const PLATEAU = 0.38;
/** The width the star layout is solved for. The map scales it to its real width with percentages. */
const STAR_LAYOUT_WIDTH = 1100;
const STAR_RADIUS = 12;
const STAR_BAND = { top: 12, bottom: 36 };
const SIMULATION_TICKS = 200;

interface StarNode extends SimulationNodeDatum {
  slug: string;
  title: string;
  targetX: number;
}

type MapPost = Pick<BlogPost, "slug" | "title" | "publishedAt">;

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

function layoutGround(stops: CareerStop[], centers: number[]) {
  const flat = PLATEAU / stops.length;
  const elevation = scaleLinear()
    .domain(centers.flatMap((center) => [center - flat, center + flat]))
    .range(stops.flatMap((stop) => [stop.elevation, stop.elevation]))
    .clamp(true);
  const height = scaleLinear().range([GROUND_LOW, GROUND_HIGH]);

  return Array.from({ length: COLUMN_COUNT }, (_, column) =>
    Math.round(height(elevation((column + 0.5) / COLUMN_COUNT)) / PIXEL) * PIXEL
  );
}

function layoutStars(stops: CareerStop[], centers: number[], posts: MapPost[]): MapStar[] {
  if (posts.length === 0) return [];

  const dates = posts.map((post) => new Date(post.publishedAt));
  const lastStart = new Date(stops[stops.length - 1].start);
  const latest = new Date(Math.max(lastStart.getTime() + 1, ...dates.map((date) => date.getTime())));
  const time = scaleTime()
    .domain([...stops.map((stop) => new Date(stop.start)), latest])
    .range([...centers, 1].map((position) => position * STAR_LAYOUT_WIDTH))
    .clamp(true);

  const nodes: StarNode[] = posts.map((post, index) => ({
    slug: post.slug,
    title: post.title,
    targetX: time(dates[index]),
    x: time(dates[index]),
  }));

  const keepInSky = () => {
    for (const node of nodes) {
      node.x = clamp(node.x ?? 0, STAR_RADIUS, STAR_LAYOUT_WIDTH - STAR_RADIUS);
      node.y = clamp(node.y ?? 0, STAR_BAND.top, STAR_BAND.bottom);
    }
  };

  const simulation = forceSimulation(nodes)
    .force("x", forceX<StarNode>((node) => node.targetX).strength(0.2))
    .force("y", forceY((STAR_BAND.top + STAR_BAND.bottom) / 2).strength(0.05))
    .force("collide", forceCollide(STAR_RADIUS).iterations(4))
    .stop();

  for (let tick = 0; tick < SIMULATION_TICKS; tick++) {
    simulation.tick();
    keepInSky();
  }

  return nodes.map(({ slug, title, x = 0, y = 0 }) => ({
    slug,
    title,
    x: Number(((x / STAR_LAYOUT_WIDTH) * 100).toFixed(2)),
    y: Math.round(y),
  }));
}

/**
 * Lays out the career map with d3. This runs on the server at build time, so none of d3 ships to the browser.
 * Stops are evenly spaced and time is stretched between them, which keeps short stops as readable as long ones.
 */
export function buildCareerMap(stops: CareerStop[], posts: MapPost[]): CareerMapLayout {
  const centers = stops.map((_, index) => (index + 0.5) / stops.length);
  const ground = layoutGround(stops, centers);
  const outline = [...ground, ground[ground.length - 1]];

  return {
    ground,
    areaPath: area<number>()
      .x((_, column) => column)
      .y0(MAP_HEIGHT)
      .y1((height) => MAP_HEIGHT - height)
      .curve(curveStepAfter)(outline) ?? "",
    ridgePath: line<number>()
      .x((_, column) => column)
      .y((height) => MAP_HEIGHT - height)
      .curve(curveStepAfter)(outline) ?? "",
    stops: stops.map((stop, index) => ({ ...stop, column: Math.floor(centers[index] * COLUMN_COUNT) })),
    stars: layoutStars(stops, centers, posts),
  };
}
