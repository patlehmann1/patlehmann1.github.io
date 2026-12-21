"use client";

import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { formatNumber } from "@/lib/discgolf";

const STEPS = 20;
const STEP_MS = 50;

export function CountUp({ value, prefix = "" }: { value: number; prefix?: string }) {
  const { ref, isInView } = useInView<HTMLSpanElement>();
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!isInView || step >= STEPS) return;
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [isInView, step]);

  const shown = prefersReducedMotion ? value : Math.round((value * step) / STEPS);

  return (
    <span ref={ref}>
      <span aria-hidden="true">{prefix}{formatNumber(shown)}</span>
      <span className="sr-only">{prefix}{formatNumber(value)}</span>
    </span>
  );
}
