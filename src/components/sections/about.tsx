"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TuiBox } from "@/components/ui/tui-box";

export function About() {
  return (
    <section id="about" className="py-16 sm:py-20 px-3 sm:px-4 lg:px-6 overflow-x-clip">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-heading text-shadow-sm mb-4">About Me</h2>
          <p className="text-muted-foreground text-body-large max-w-2xl mx-auto">
            Full-stack engineer with 7+ years across fintech, enterprise, and federal government systems
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 items-start">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <div>
              <h3 className="text-subheading gradient-warm text-shadow-warm mb-6">How I Got Here</h3>
              <div className="space-y-6 text-body-large text-muted-foreground">
                <p>
                  I started out writing Node.js microservices at Homes.com and grew into full-stack work across
                  C#/.NET, TypeScript, Angular, and React. Most of my career has been in payments, where merchants
                  depend on the software working every day.
                </p>
                <p>
                  At Global Payments, I helped more than 25 engineers adopt GitHub Copilot and brought agentic
                  workflows to my team. Now I use Claude Code every day at OPM. Agents made the parts of the job I
                  already enjoyed matter even more: getting a requirement right before work starts, and leaving a
                  codebase easier to change than I found it.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <TuiBox title="Quick Stats" className="bg-muted/30">
              <div className="grid grid-cols-2 lg:grid-cols-[auto_auto] gap-4 lg:gap-x-2 text-center">
                <div>
                  <div className="font-display text-lg text-primary">7+</div>
                  <div className="text-caption text-muted-foreground">Years of Experience</div>
                </div>
                <div>
                  <div className="font-display text-lg text-primary">22K+</div>
                  <div className="text-caption text-muted-foreground">Merchants Served</div>
                </div>
                <div>
                  <div className="font-display text-lg text-primary">40%</div>
                  <div className="text-caption text-muted-foreground">Faster PR Cycles</div>
                </div>
                <div>
                  <div className="font-display text-lg text-primary">3</div>
                  <div className="text-caption text-muted-foreground">Organizations</div>
                </div>
              </div>
            </TuiBox>

            <TuiBox title="Beyond Code" className="bg-muted/30">
              <ul className="space-y-2 text-caption text-muted-foreground">
                <li>* Living out my Christian faith through work and service</li>
                <li>* <Link href="/discgolf" className="text-primary underline underline-offset-4 hover:text-foreground transition-colors">Disc golf strategy & precision</Link></li>
                <li>* Christian study & apologetics</li>
                <li>* Family time with Hillary, Adeline, and Eloise</li>
              </ul>
            </TuiBox>
          </motion.div>
        </div>
      </div>
    </section>
  );
}