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

      <div className="relative max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 pt-4 sm:pt-6 md:pt-4 lg:pt-2 pb-10">
        <div className="flex flex-col items-center pt-8 sm:pt-10 md:pt-8 lg:pt-4 lg:grid lg:grid-cols-[auto_1fr] lg:gap-12 lg:items-center">

          {/* Headshot - Left column on desktop, top on mobile */}
          <motion.div
            variants={motionVariants}
            initial="hidden"
            animate="visible"
            className="flex justify-center lg:justify-start mb-6 lg:mb-0"
          >
            <div className="relative w-40 h-40 sm:w-44 sm:h-44 md:w-48 md:h-48 lg:w-60 lg:h-60 xl:w-64 xl:h-64">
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
          </motion.div>

          {/* Content - Right column on desktop */}
          <div className="text-center lg:text-left space-y-4 sm:space-y-5 md:space-y-6 min-w-0">
            <motion.div
              variants={motionVariants}
              initial="hidden"
              animate="visible"
              className="space-y-6 lg:space-y-4"
            >
              <div className="flex items-center justify-center lg:justify-start gap-3 text-primary font-550 tracking-wide text-caption">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                Full-stack engineer &middot; Federal software engineer at OPM &middot; Retirement Services
              </div>

              <h1 className="text-display lg:whitespace-nowrap lg:text-[2.5rem] xl:text-5xl">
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

              <div className="text-subheading font-350 text-muted-foreground">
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

              <div className="max-w-2xl mx-auto lg:max-w-none text-body-large text-muted-foreground">
                I like building software that people depend on every day. Agents can write a lot of the code
                now. Knowing what to build, checking the work, and owning what ships is still on me. I work mostly
                in TypeScript, React, and MSSQL, and these days I&apos;m helping modernize the systems behind
                federal retirement.
              </div>
            </motion.div>

            <motion.div
              variants={motionVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: prefersReducedMotion ? 0 : 0.2 }}
              className="flex flex-col lg:flex-row-reverse lg:justify-end items-center gap-4 sm:gap-5"
            >
              <div className="flex items-center gap-4">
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

              <Button size="lg" className="min-w-0 flex-shrink" asChild>
                <a href="mailto:contact@patricklehmann.io">
                  <Mail className="mr-2 h-4 w-4" />
                  Let&apos;s Connect
                </a>
              </Button>
            </motion.div>
          </div>

        </div>

        <div className="mt-10 lg:mt-4">
          <CareerMap layout={careerMap} />
        </div>
      </div>
    </section>
  );
}
