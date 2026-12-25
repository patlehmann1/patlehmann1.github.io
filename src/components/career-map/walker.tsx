import { PixelSprite } from "@/components/discgolf/pixel-sprite";
import { COLUMN_COUNT } from "@/lib/career-map";
import { cn } from "@/lib/utils";
import { WALKER_COLORS, WALKER_FRAMES } from "./sprites";
import { useWalker } from "./use-walker";

const COLUMNS_PER_STRIDE = 3;
/** Keeps the walker beside a stop instead of in front of its sprite. */
const OFFSET_PX = -44;

interface WalkerProps {
  ground: number[];
  start: number;
  target: number;
}

export function Walker({ ground, start, target }: WalkerProps) {
  const { column, isFacingLeft, isWalking } = useWalker(start, target);
  const stride = isWalking ? Math.floor(column / COLUMNS_PER_STRIDE) % WALKER_FRAMES.length : 0;

  return (
    <svg
      aria-hidden="true"
      data-testid="walker"
      data-column={column}
      viewBox="0 0 16 20"
      className={cn("pointer-events-none absolute z-10 h-[30px] w-6", isFacingLeft && "-scale-x-100")}
      style={{ left: `${((column + 0.5) / COLUMN_COUNT) * 100}%`, bottom: ground[column], marginLeft: OFFSET_PX }}
    >
      <PixelSprite rows={WALKER_FRAMES[stride]} colors={WALKER_COLORS} x={0} y={0} />
    </svg>
  );
}
