"use client";

import { motion } from "framer-motion";

const skillGroups = [
  {
    title: "Languages",
    skills: ["TypeScript", "JavaScript", "C#", "SQL", "Go"],
  },
  {
    title: "Frameworks",
    skills: ["React", "Redux", "Node.js", ".NET", "Angular", "Next.js"],
  },
  {
    title: "Data & APIs",
    skills: ["SQL Server", "MongoDB", "REST APIs"],
  },
  {
    title: "Infrastructure",
    skills: ["AWS", "Docker", "Kubernetes", "GitHub Actions"],
  },
  {
    title: "Practices",
    skills: ["Agentic development", "Claude Code", "GitHub Copilot", "Jest", "Legacy modernization", "Accessibility"],
  },
];

export function Skills() {
  return (
    <section id="skills" className="py-16 sm:py-20 px-3 sm:px-4 lg:px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16"
        >
          <h2 className="text-heading text-shadow-sm mb-4">Technical Skills</h2>
          <p className="text-muted-foreground text-body-large max-w-2xl mx-auto">
            The tools I reach for most, strongest first
          </p>
        </motion.div>

        <motion.dl
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          viewport={{ once: true }}
          className="bg-card border rounded-lg shadow-warm divide-y divide-border"
        >
          {skillGroups.map((group) => (
            <div key={group.title} className="grid gap-3 p-4 sm:p-6 sm:grid-cols-[10rem_1fr] sm:items-baseline">
              <dt className="font-semibold text-primary">{group.title}</dt>
              <dd className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span key={skill} className="px-3 py-1 bg-primary/10 text-caption rounded-full tech-badge">
                    {skill}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
