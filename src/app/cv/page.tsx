"use client";

import Link from "next/link";
import { ArrowLeft, Printer, Mail, Phone, MapPin, Globe } from "lucide-react";
import { useLiveProfile } from "@/lib/useLiveProfile";

export default function CVPage() {
  const profile = useLiveProfile();

  return (
    <div className="min-h-screen bg-canvas text-ink py-8 sm:py-12 px-4 sm:px-6">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print mx-auto max-w-[840px] mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-ink-secondary hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back to portfolio</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors active:scale-[0.98]"
        >
          <Printer className="w-4 h-4" strokeWidth={1.5} />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* A4 Editorial Paper Sheet */}
      <article className="cv-sheet mx-auto max-w-[840px] bg-[#f7f4ee] text-[#1f1b16] rounded-xl border border-[rgba(31,27,22,0.12)] shadow-[0_12px_40px_rgba(0,0,0,0.35)] p-7 sm:p-12">
        {/* Header */}
        <header className="pb-6 border-b border-[#1f1b16]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.02em] text-[#1f1b16]">
              Harsh Kumar Singh
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#5e554a]">
              Video Editor · Motion Graphics · Web Developer
            </p>
          </div>

          <div className="space-y-1 text-xs sm:text-[13px] text-[#5e554a] sm:text-right">
            <div className="flex sm:justify-end items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>{profile.location || "Hubli, Karnataka, India"}</span>
            </div>
            <div className="flex sm:justify-end items-center gap-1.5 tabular-nums">
              <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <a
                href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                className="hover:text-[#1f1b16]"
              >
                {profile.phone}
              </a>
            </div>
            <div className="flex sm:justify-end items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <a
                href={`mailto:${profile.email}`}
                className="hover:text-[#1f1b16]"
              >
                {profile.email}
              </a>
            </div>
            <div className="flex sm:justify-end items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <Link href="/" className="hover:text-[#1f1b16] underline">
                harshedits.portfolio
              </Link>
            </div>
          </div>
        </header>

        {/* Summary */}
        <section className="py-5 border-b border-[#1f1b16]/12">
          <h2 className="text-xs font-semibold tracking-wide text-[#7b7266] mb-2">
            Profile
          </h2>
          <p className="text-[14px] leading-[1.6] text-[#2b2620]">
            Creative video editor and motion designer with 5+ years of
            post-production experience across documentary storytelling, 9:16
            vertical reels, 3D camera tracking, and After Effects motion
            systems. Alongside editing, I build custom web applications, client
            e-commerce storefronts with admin dashboards, and creative tools
            including my own After Effects plugin.
          </p>
        </section>

        {/* Two-column body */}
        <div className="pt-6 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Education, Skills, Languages */}
          <aside className="md:col-span-4 space-y-6 md:border-r md:border-[#1f1b16]/12 md:pr-6">
            <div>
              <h2 className="text-xs font-semibold tracking-wide text-[#7b7266] mb-3">
                Education & Certifications
              </h2>
              <div className="space-y-3.5 text-[13px]">
                <div>
                  <div className="font-semibold text-[#1f1b16]">
                    Arena Animation, Hubli
                  </div>
                  <div className="text-[#5e554a]">
                    Video Editing & Graphic Design
                  </div>
                  <div className="font-mono text-[11px] text-[#7b7266] mt-0.5 tabular-nums">
                    2024
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-[#1f1b16]">
                    BITS, Hubli
                  </div>
                  <div className="text-[#5e554a]">
                    Certified Hardware & Network Engineer (CHNE)
                  </div>
                  <div className="font-mono text-[11px] text-[#7b7266] mt-0.5 tabular-nums">
                    2022
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-[#1f1b16]">
                    Global College of Management, IT & Commerce
                  </div>
                  <div className="text-[#5e554a]">High School</div>
                  <div className="font-mono text-[11px] text-[#7b7266] mt-0.5 tabular-nums">
                    2019
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#1f1b16]/12">
              <h2 className="text-xs font-semibold tracking-wide text-[#7b7266] mb-3">
                Video & Motion
              </h2>
              <ul className="space-y-1 text-[13px] text-[#2b2620]">
                <li>Adobe Premiere Pro</li>
                <li>Adobe After Effects</li>
                <li>3D Camera Tracking & Rotoscoping</li>
                <li>GeoLayers Map Animations</li>
                <li>Documentary & 9:16 Reels</li>
                <li>Adobe Photoshop & Illustrator</li>
                <li>Sound Design & Color Grading</li>
              </ul>
            </div>

            <div className="pt-5 border-t border-[#1f1b16]/12">
              <h2 className="text-xs font-semibold tracking-wide text-[#7b7266] mb-3">
                Web & Development
              </h2>
              <ul className="space-y-1 text-[13px] text-[#2b2620]">
                <li>Next.js, React, TypeScript</li>
                <li>Tailwind CSS & Framer Motion</li>
                <li>Firebase (Auth, Firestore)</li>
                <li>Cloudinary Media Pipelines</li>
                <li>E-Commerce & Admin Dashboards</li>
                <li>After Effects Plugin Tooling</li>
              </ul>
            </div>

            <div className="pt-5 border-t border-[#1f1b16]/12">
              <h2 className="text-xs font-semibold tracking-wide text-[#7b7266] mb-2">
                Languages
              </h2>
              <p className="text-[13px] text-[#2b2620]">English, Hindi</p>
            </div>
          </aside>

          {/* Right Column: Experience & Web Builds */}
          <div className="md:col-span-8 space-y-6">
            <div>
              <h2 className="text-xs font-semibold tracking-wide text-[#7b7266] mb-4">
                Work Experience
              </h2>

              <div className="space-y-6">
                {/* Freelance */}
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#1f1b16]">
                      Freelance Video Editor & Web Developer
                    </h3>
                    <span className="font-mono text-xs text-[#7b7266] tabular-nums">
                      Sep 2024 — Present · Remote
                    </span>
                  </div>
                  <div className="text-[13px] text-[#5e554a] mb-2">
                    Self-Employed (HARSH EDITS)
                  </div>
                  <ul className="list-disc pl-4 space-y-1.5 text-[13.5px] leading-[1.55] text-[#2b2620]">
                    <li>
                      Edited 30+ client projects across documentary breakdowns,
                      SaaS product launches, e-commerce ads, and 9:16 vertical
                      reels, averaging 10K+ views per video.
                    </li>
                    <li>
                      Built dynamic motion graphics, GeoLayers map animations,
                      and 3D camera-tracked sequences in After Effects, driving
                      up to a 20% lift in client engagement.
                    </li>
                    <li>
                      Produced Hindi and English ad campaigns with culturally
                      tailored pacing, sound design, and visual packaging.
                    </li>
                    <li>
                      Designed and shipped custom web platforms and client
                      storefronts alongside video post-production.
                    </li>
                  </ul>
                </div>

                {/* YouTube Creator */}
                <div className="pt-5 border-t border-[#1f1b16]/12">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#1f1b16]">
                      YouTube Content Editor & Motion Creator
                    </h3>
                    <span className="font-mono text-xs text-[#7b7266] tabular-nums">
                      2021 — 2024 · Hubli
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#2b2620]">
                    Spent three years producing, cutting, and packaging YouTube
                    videos—mastering retention pacing, script-to-timeline
                    assembly, rotoscoping, and high-CTR thumbnail composition.
                  </p>
                </div>

                {/* Techstore */}
                <div className="pt-5 border-t border-[#1f1b16]/12">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#1f1b16]">
                      Desktop & Hardware Engineer
                    </h3>
                    <span className="font-mono text-xs text-[#7b7266] tabular-nums">
                      2022 — 2023 · Hubli
                    </span>
                  </div>
                  <div className="text-[13px] text-[#5e554a] mb-2">
                    Techstore
                  </div>
                  <ul className="list-disc pl-4 space-y-1.5 text-[13.5px] leading-[1.55] text-[#2b2620]">
                    <li>
                      Assembled custom desktops, installed Windows & creative
                      software suites, and handled hardware/software
                      diagnostics.
                    </li>
                    <li>
                      Repaired, maintained, and optimized desktops and laptops
                      for both individual and office performance workloads.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Coding & Web Projects */}
            <div className="pt-5 border-t border-[#1f1b16]/12">
              <h2 className="text-xs font-semibold tracking-wide text-[#7b7266] mb-3">
                Selected Web & Software Builds
              </h2>

              <div className="space-y-3 text-[13.5px] leading-[1.55] text-[#2b2620]">
                <div>
                  <span className="font-semibold text-[#1f1b16]">
                    EasyWorkflow Pro
                  </span>{" "}
                  — Built the product website and storefront to sell my own
                  custom Adobe After Effects plugin for video editors.
                </div>
                <div>
                  <span className="font-semibold text-[#1f1b16]">
                    SoftwareHubs (softwarehubs.in)
                  </span>{" "}
                  — Self-built digital platform providing users curated creative
                  software, editing tools, and plugins.
                </div>
                <div>
                  <span className="font-semibold text-[#1f1b16]">
                    Tech Beast Hubli
                  </span>{" "}
                  — Client e-commerce storefront and custom admin dashboard for
                  selling new and refurbished laptops, desktops, and PC
                  components.
                </div>
                <div>
                  <span className="font-semibold text-[#1f1b16]">
                    Client Video Portfolios
                  </span>{" "}
                  — Designed and developed responsive portfolio websites with
                  smooth animations and custom CMS workflows.
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
