"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { MapPin, Mail, Phone, FileText } from "lucide-react";
import { JOURNEY, JourneyMilestone } from "@/data/portfolio";
import { useLiveProfile } from "@/lib/useLiveProfile";
import { fetchJourneyFromFirestore } from "@/lib/portfolioStore";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AboutSection() {
  const profile = useLiveProfile();
  const [journey, setJourney] = useState<JourneyMilestone[]>(JOURNEY);
  const [activeYear, setActiveYear] = useState(
    JOURNEY[JOURNEY.length - 1].year
  );

  useEffect(() => {
    let active = true;
    fetchJourneyFromFirestore()
      .then((remote) => {
        if (active && remote && remote.length > 0) {
          setJourney(remote);
          setActiveYear(remote[remote.length - 1].year);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="about"
      className="py-20 sm:py-28 border-b border-[rgba(239,233,222,0.08)]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: EASE }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        >
          {/* Left column: Portrait + Bio & Details */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-ink">
              Editing for rhythm, retention, and story clarity
            </h2>

            <div className="mt-8 flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-surface border border-[rgba(239,233,222,0.1)] shrink-0">
                <img
                  src="/images/profile.png"
                  alt={profile.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="space-y-4">
                <p className="text-[15px] text-ink-secondary leading-[1.6]">
                  {profile.aboutLead}
                </p>
                <p className="text-[15px] text-ink-secondary leading-[1.6]">
                  {profile.aboutBody}
                </p>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-[rgba(239,233,222,0.08)]">
              <div className="flex items-start gap-3">
                <MapPin
                  className="w-4 h-4 text-ink-muted mt-0.5 shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs text-ink-muted">Location</div>
                  <div className="text-sm text-ink mt-0.5">
                    {profile.location}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="w-4 h-4 text-ink-muted mt-0.5 shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs text-ink-muted">Email</div>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-sm text-ink hover:text-ember transition-colors mt-0.5 block break-all"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="w-4 h-4 text-ink-muted mt-0.5 shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs text-ink-muted">Phone</div>
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                    className="text-sm text-ink hover:text-ember transition-colors mt-0.5 block tabular-nums"
                  >
                    {profile.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText
                  className="w-4 h-4 text-ink-muted mt-0.5 shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs text-ink-muted">Resume</div>
                  <Link
                    href="/cv"
                    className="text-sm text-ember hover:underline mt-0.5 block"
                  >
                    View CV
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Interactive Editing Journey */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[rgba(239,233,222,0.08)]">
                <span className="text-base font-medium text-ink">
                  Editing journey
                </span>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  2022 — 2026
                </span>
              </div>

              <div className="divide-y divide-[rgba(239,233,222,0.08)]">
                {journey.map((item) => {
                  const isActive = item.year === activeYear;
                  return (
                    <button
                      key={item.year}
                      type="button"
                      onClick={() => setActiveYear(item.year)}
                      className="w-full text-left py-4 first:pt-2 last:pb-1 transition-colors duration-150"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <span
                            className={`font-mono text-xs tabular-nums w-16 shrink-0 ${
                              isActive ? "text-ember" : "text-ink-muted"
                            }`}
                          >
                            {item.year}
                          </span>
                          <span
                            className={`text-sm sm:text-base font-medium ${
                              isActive ? "text-ink" : "text-ink-secondary"
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                        <span className="text-xs text-ink-muted shrink-0">
                          {item.tag}
                        </span>
                      </div>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3, ease: EASE }}
                            className="overflow-hidden mt-2.5 pl-20 text-sm text-ink-secondary leading-relaxed"
                          >
                            {item.summary}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
