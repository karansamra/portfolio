"use client";

import { motion } from "framer-motion";
import { Cloud, Layout, GitBranch, Shield, Cpu, Server } from "lucide-react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Badge } from "@/components/shared/Badge";

type Tone = "blue" | "green" | "purple" | "orange" | "red";

// Icon names come from `content/profile/expertise.json`.
const ICONS: Record<string, { Icon: React.ComponentType<{ className?: string }>; tone: Tone }> = {
  cloud: { Icon: Cloud, tone: "blue" },
  layout: { Icon: Layout, tone: "blue" },
  "git-branch": { Icon: GitBranch, tone: "green" },
  shield: { Icon: Shield, tone: "red" },
  cpu: { Icon: Cpu, tone: "purple" },
  server: { Icon: Server, tone: "orange" },
};

const TONE_CLASSES: Record<Tone, string> = {
  blue: "bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400",
  green: "bg-accent-50 dark:bg-accent-950/50 text-accent-600 dark:text-accent-400",
  purple: "bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400",
  orange: "bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400",
  red: "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400",
};

interface ExpertiseProps {
  groups: { name: string; icon: string; items: string[] }[];
}

export default function Expertise({ groups }: ExpertiseProps) {
  return (
    <section id="expertise" aria-labelledby="expertise-heading" className="py-24 section-padding bg-slate-50 dark:bg-slate-900/30">
      <div className="section-container">
        <SectionHeader
          id="expertise-heading"
          eyebrow="Expertise"
          title="Areas of Specialisation"
          description="The domains where I help teams design, build and evolve software systems."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group, i) => {
            const { Icon, tone } = ICONS[group.icon] ?? ICONS.cloud;
            return (
              <motion.article
                key={group.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2.5 rounded-xl ${TONE_CLASSES[tone]}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm">{group.name}</h3>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <li key={skill}>
                      <Badge variant={tone}>{skill}</Badge>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
