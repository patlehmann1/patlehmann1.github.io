import Link from "next/link";
import { PixelSprite } from "@/components/discgolf/pixel-sprite";
import type { MapStar } from "@/lib/career-map";
import { cn } from "@/lib/utils";
import { STAR_SPRITE } from "./sprites";

/** Blog posts plotted by publish date. Hidden on small screens, where the stars would be too close together to tap. */
export function PostStars({ stars }: { stars: MapStar[] }) {
  if (stars.length === 0) return null;

  const firstX = Math.min(...stars.map((star) => star.x));

  return (
    <div className="hidden lg:block">
      <span
        aria-hidden="true"
        className="absolute top-4 pr-5 text-xs text-muted-foreground"
        style={{ right: `${100 - firstX}%` }}
      >
        Blog Posts
      </span>
      <ul aria-label="Blog posts by date">
        {stars.map(({ slug, title, x, y }) => (
          <li key={slug}>
            <Link
              href={`/blog/${slug}`}
              aria-label={title}
              className="group absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center hover:z-20 focus-visible:z-20"
              style={{ left: `${x}%`, top: y }}
            >
              <svg aria-hidden="true" viewBox="0 0 10 10" className="h-2.5 w-2.5 transition-transform group-hover:scale-150 group-focus-visible:scale-150">
                <PixelSprite rows={STAR_SPRITE} colors={{ p: "fill-primary" }} x={0} y={0} />
              </svg>
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute top-full hidden w-max max-w-xs border border-foreground/40 bg-popover px-2 py-1 text-xs text-popover-foreground group-hover:block group-focus-visible:block",
                  x > 50 ? "right-0" : "left-0"
                )}
              >
                {title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
