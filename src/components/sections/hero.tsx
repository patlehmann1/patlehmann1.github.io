"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Mail } from "@/components/ui/icons/pixel";
import { Typewriter } from "@/components/ui/typewriter";
import { useReducedMotion, createMotionVariants } from "@/hooks/useReducedMotion";
import { GitHubIcon } from "@/components/ui/icons/github-icon";
import { LinkedInIcon } from "@/components/ui/icons/linkedin-icon";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { CareerMap } from "@/components/career-map/career-map";
import type { CareerMapLayout } from "@/lib/career-map";
import Image from "next/image";

export function Hero({ careerMap }: { careerMap: CareerMapLayout }) {
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const motionVariants = createMotionVariants(prefersReducedMotion);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="lg:min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-20 sm:opacity-30" />

      <div className="relative max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 pt-2 pb-10">
        <motion.div
          variants={motionVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-[auto_1fr] items-center gap-x-4 sm:gap-x-8 lg:gap-x-12 gap-y-3 sm:gap-y-5 lg:gap-y-4 pt-1 sm:pt-6 lg:pt-4"
        >
          <div className="col-span-2 lg:col-span-1 lg:col-start-2 flex items-center gap-3 text-primary font-350 tracking-wide text-xs sm:text-sm">
            <div className="w-2 h-2 shrink-0 bg-primary rounded-full animate-pulse" />
            Full-stack engineer &middot; Federal software engineer at OPM &middot; Retirement Services
          </div>

          <div className="relative w-24 h-24 sm:w-40 sm:h-40 lg:w-60 lg:h-60 xl:w-64 xl:h-64 lg:col-start-1 lg:row-start-1 lg:row-span-4">
            <Image
              src="/images/headshot.jpg"
              alt="Patrick Lehmann headshot"
              fill
              priority
              className={cn(
                "rounded-full",
                "border-4",
                "transition-all duration-300",
                "object-cover",
                mounted && theme === "synthwave"
                  ? "border-[#00d9ff] shadow-[0_0_20px_rgba(0,217,255,0.5),0_0_40px_rgba(255,0,255,0.3)]"
                  : "border-primary/30 shadow-warm"
              )}
            />
          </div>

          <div className="min-w-0 space-y-2 lg:space-y-4">
            <h1 className="text-display max-lg:text-[clamp(1.5rem,7.7vw,3.25rem)] lg:whitespace-nowrap lg:text-[2.5rem] xl:text-5xl">
              <span className={cn(
                mounted && theme === "synthwave"
                  ? "gradient-synthwave text-neon-glow"
                  : "gradient-warm text-shadow-glow"
              )}>
                Patrick
              </span>{" "}
              <br className="lg:hidden" />
              <span className={cn(
                mounted && theme === "synthwave"
                  ? "gradient-synthwave text-neon-glow"
                  : "gradient-warm text-shadow-glow"
              )}>Lehmann</span>
            </h1>

            <div className="text-subheading max-sm:text-[clamp(0.75rem,3.9vw,1.25rem)] font-350 text-muted-foreground">
              <Typewriter
                className="font-mono"
                texts={[
                  "Faith-Driven Developer",
                  "Agentic Workflow Builder",
                  "Side Project Tinkerer",
                  "Accessibility Advocate",
                  "Technical Writer"
                ]}
                speed={80}
                deleteSpeed={40}
                delayBetween={2500}
              />
            </div>
          </div>

          <div className="col-span-2 lg:col-span-1 lg:col-start-2 text-body-large max-sm:text-[0.9375rem] max-sm:leading-relaxed text-muted-foreground">
            I like building software that people depend on every day. Agents can write a lot of the code
            now. Knowing what to build, checking the work, and owning what ships is still on me. I work mostly
            in TypeScript, React, and MSSQL, and these days I&apos;m helping modernize the systems behind
            federal retirement.
          </div>

          <div className="col-span-2 lg:col-span-1 lg:col-start-2 flex flex-row-reverse flex-wrap justify-end items-center gap-x-4 max-[389px]:gap-x-2 sm:gap-x-5 gap-y-3 pt-1 lg:pt-2">
            <div className="flex items-center gap-2 max-[389px]:gap-0 sm:gap-4">
              <a
                href="https://github.com/patlehmann1"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-muted-foreground hover:text-primary transition-colors"
                aria-label="GitHub Profile"
              >
                <GitHubIcon className="h-6 w-6" />
              </a>
              <a
                href="https://linkedin.com/in/patlehmann"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-muted-foreground hover:text-primary transition-colors"
                aria-label="LinkedIn Profile"
              >
                <LinkedInIcon className="h-6 w-6" />
              </a>
            </div>
            <Button size="lg" className="min-w-0 flex-shrink max-sm:px-5 max-[389px]:px-3 max-[359px]:text-xs" asChild>
              <a href="mailto:contact@patricklehmann.io">
                <Mail className="mr-2 h-4 w-4" />
                Let&apos;s Connect
              </a>
            </Button>
          </div>
        </motion.div>

        <div className="-mt-4 sm:mt-0 lg:mt-4">
          <CareerMap layout={careerMap} />
        </div>
      </div>
    </section>
  );
}
