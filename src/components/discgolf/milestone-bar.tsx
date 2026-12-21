"use client";

import { useInView } from "@/hooks/useInView";

const MILESTONE_STEP = 50;
const SEGMENT_COUNT = 25;

export function MilestoneBar({ rating }: { rating: number }) {
  const { ref, isInView } = useInView<HTMLDivElement>();
  const previous = Math.floor(rating / MILESTONE_STEP) * MILESTONE_STEP;
  const next = previous + MILESTONE_STEP;
  const filledCount = Math.floor(((rating - previous) / MILESTONE_STEP) * SEGMENT_COUNT);

  return (
    <div ref={ref} data-in-view={isInView}>
      <div className="flex justify-between gap-4 mb-2 text-caption text-muted-foreground">
        <span>Next milestone: {next}</span>
        <span>{next - rating} to go</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Progress to a ${next} rating`}
        aria-valuemin={previous}
        aria-valuemax={next}
        aria-valuenow={rating}
        className="flex gap-[2px] border-2 border-foreground/40 p-1 h-7"
      >
        {Array.from({ length: SEGMENT_COUNT }, (_, index) => (
          <span key={index} className="flex-1 bg-foreground/10">
            {index < filledCount && (
              <span className="pixel-pop block h-full bg-primary" style={{ animationDelay: `${index * 40}ms` }} />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
