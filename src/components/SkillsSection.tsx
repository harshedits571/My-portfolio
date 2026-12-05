"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SKILLS, SkillItem } from "@/data/portfolio";
import { fetchSkillsFromFirestore } from "@/lib/portfolioStore";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SkillsSection() {
  const [skills, setSkills] = useState<SkillItem[]>(SKILLS);

  useEffect(() => {
    let active = true;
    fetchSkillsFromFirestore()
      .then((remote) => {
        if (active && remote) setSkills(remote);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <section
      id="skills"
      className="py-20 sm:py-28 border-b border-[rgba(239,233,222,0.08)]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-ink">
              Tools & craft
            </h2>
          </div>
          <p className="text-[15px] text-ink-secondary max-w-[44ch]">
            Every cut, map animation, rotoscope mask, and thumbnail is built in
            house across the Adobe and 3D post-production stack.
          </p>
        </div>

        <div className="rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] divide-y divide-[rgba(239,233,222,0.08)]">
          {skills.map((skill, idx) => (
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.35,
                delay: Math.min(idx * 0.03, 0.2),
                ease: EASE,
              }}
              className="px-5 sm:px-8 py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
            >
              <div className="md:col-span-4 text-base font-medium text-ink">
                {skill.name}
              </div>
              <div className="md:col-span-2 text-xs text-ink-muted">
                {skill.role}
              </div>
              <div className="md:col-span-5 text-sm text-ink-secondary leading-relaxed">
                {skill.detail}
              </div>
              <div className="md:col-span-1 md:text-right font-mono text-xs text-ink-muted">
                {skill.level}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
