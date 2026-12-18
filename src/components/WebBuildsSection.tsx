"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Globe } from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/portfolio";
import { fetchProjectsFromFirestore } from "@/lib/portfolioStore";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function WebBuildsSection() {
  const [webProjects, setWebProjects] = useState<ProjectItem[]>(() =>
    PROJECTS.filter((p) => p.format === "web")
  );
  const [activeId, setActiveId] = useState<string>(
    () => PROJECTS.find((p) => p.format === "web")?.id ?? ""
  );

  useEffect(() => {
    let active = true;
    fetchProjectsFromFirestore()
      .then((remote) => {
        if (!active || remote.length === 0) return;
        const hasAnyRemoteWeb = remote.some((p) => p.format === "web");
        const visibleWeb = remote.filter((p) => p.format === "web" && !p.hidden);
        if (hasAnyRemoteWeb) {
          setWebProjects(visibleWeb);
          setActiveId(visibleWeb[0]?.id ?? "");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (webProjects.length === 0) return null;

  const activeProject =
    webProjects.find((p) => p.id === activeId) ?? webProjects[0];

  return (
    <section
      id="web-builds"
      className="py-20 sm:py-28 border-b border-[rgba(239,233,222,0.08)]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Editorial context + active build preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 self-start">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-ink-muted mb-3">
              <Globe className="w-3.5 h-3.5 text-ember" strokeWidth={1.5} />
              <span>Side craft · Web design & dev</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-ink">
              Also on the web
            </h2>

            <p className="mt-4 text-[15px] text-ink-secondary leading-[1.6]">
              Video editing is my primary craft, and on the side I also design
              and build clean websites — from my own portfolio to client
              e-commerce storefronts.
            </p>

            <AnimatePresence mode="wait">
              {activeProject?.thumbnail && (
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="mt-8 rounded-2xl overflow-hidden bg-deep border border-[rgba(239,233,222,0.1)]"
                >
                  <img
                    src={activeProject.thumbnail}
                    alt={activeProject.title}
                    className="w-full h-auto max-h-[420px] object-contain block mx-auto"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Interactive numbered list of web builds */}
          <div className="lg:col-span-7 rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] divide-y divide-[rgba(239,233,222,0.08)]">
            {webProjects.map((item, idx) => {
              const isSelected = item.id === activeProject?.id;
              const num = String(idx + 1).padStart(2, "0");
              const targetUrl = item.liveUrl || item.watchUrl;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE }}
                  onMouseEnter={() => setActiveId(item.id)}
                  onClick={() => setActiveId(item.id)}
                  className={`p-6 sm:p-7 cursor-pointer transition-colors duration-150 ${
                    isSelected ? "bg-elevated/60" : "hover:bg-elevated/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono text-xs tabular-nums shrink-0 ${
                          isSelected ? "text-ember" : "text-ink-muted"
                        }`}
                      >
                        {num}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs text-ink-muted">
                          {item.category} · {item.year}
                        </div>
                        <h3 className="mt-1 text-lg sm:text-xl font-medium text-ink">
                          {item.title}
                        </h3>
                      </div>
                    </div>

                    {targetUrl ? (
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.12)] text-xs font-medium text-ink hover:border-ember hover:text-ember transition-colors shrink-0"
                      >
                        <span>Visit</span>
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </a>
                    ) : (
                      <a
                        href="#contact"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-canvas border border-[rgba(239,233,222,0.12)] text-xs text-ink-secondary hover:text-ink transition-colors shrink-0"
                      >
                        <span>Demo</span>
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </a>
                    )}
                  </div>

                  <p className="mt-3 pl-8 text-sm text-ink-secondary leading-relaxed">
                    {item.summary}
                  </p>

                  <div className="mt-4 pl-8 flex flex-wrap gap-2">
                    {item.tools.map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 rounded-md bg-canvas border border-[rgba(239,233,222,0.08)] text-xs text-ink-muted"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
