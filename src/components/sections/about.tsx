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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-16 items-start">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="lg:col-span-2 space-y-6 sm:space-y-8"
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
                  The parts of the job I enjoy most happen around the code. I like getting a requirement right
                  before work starts, leaving a codebase easier to change than I found it, and helping a team get
                  real value out of SI tools without cutting corners.
                </p>
              </div>
            </div>

            <TuiBox title="Beyond Code" className="bg-muted/30">
              <ul className="space-y-2 text-caption text-muted-foreground">
                <li>* <Link href="/discgolf" className="text-primary underline underline-offset-4 hover:text-foreground transition-colors">Disc golf strategy & precision</Link></li>
                <li>* Christian study & apologetics</li>
                <li>* Family time with Hillary, Adeline, and Eloise</li>
              </ul>
            </TuiBox>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="space-y-4 sm:space-y-6 mt-8 lg:mt-0"
          >
            <TuiBox title="What Drives Me" className="bg-card shadow-warm">
              <div className="space-y-4 text-caption text-muted-foreground">
                <div className="flex items-start gap-3">
                  <span className="text-primary font-mono text-xs mt-1">01</span>
                  <span>Living out my Christian faith through work and service</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary font-mono text-xs mt-1">02</span>
                  <span>Solving complex problems with elegant solutions</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary font-mono text-xs mt-1">03</span>
                  <span>Mentoring teams through technological transitions</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary font-mono text-xs mt-1">04</span>
                  <span>Shipping production systems that serve real businesses</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary font-mono text-xs mt-1">05</span>
                  <span>Championing modern development practices</span>
                </div>
              </div>
            </TuiBox>

            <TuiBox title="Quick Stats" className="bg-muted/30">
              <div className="grid grid-cols-2 gap-4 text-center">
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
          </motion.div>
        </div>
      </div>
    </section>
  );
}