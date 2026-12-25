import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export const STEP_MS = 24;

/** Walks one column at a time toward the target. Visitors who prefer reduced motion see the walker already there. */
export function useWalker(start: number, target: number) {
  const prefersReducedMotion = useReducedMotion();
  const [column, setColumn] = useState(start);
  const [isFacingLeft, setIsFacingLeft] = useState(false);
  const isWalking = !prefersReducedMotion && column !== target;

  useEffect(() => {
    if (!isWalking) return;

    setIsFacingLeft(target < column);
    const timer = setTimeout(() => setColumn(column + Math.sign(target - column)), STEP_MS);
    return () => clearTimeout(timer);
  }, [column, target, isWalking]);

  useEffect(() => {
    if (prefersReducedMotion) setColumn(target);
  }, [prefersReducedMotion, target]);

  return { column: prefersReducedMotion ? target : column, isFacingLeft, isWalking };
}
