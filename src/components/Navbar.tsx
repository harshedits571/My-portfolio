"use client";

import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

function formatTimecode(progress: number): string {
  const totalFrames = Math.floor(progress * 24 * 90);
  const frames = totalFrames % 24;
  const totalSeconds = Math.floor(totalFrames / 24);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `00:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [timecode, setTimecode] = useState("00:00:00:00");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setTimecode(formatTimecode(progress));
      setScrolled(scrollTop > 24);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color] duration-200 ${
        scrolled
          ? "bg-canvas/90 backdrop-blur-md border-b border-[rgba(239,233,222,0.08)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <a
            href="#"
            className="text-base font-medium tracking-tight text-ink"
          >
            {PROFILE.brand}
          </a>
          <div className="hidden md:flex items-center gap-2 pl-4 border-l border-[rgba(239,233,222,0.1)] font-mono text-xs text-ink-muted tabular-nums">
            <span>{timecode}</span>
            <span>· 24fps</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-ink-secondary hover:text-ink transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-ink text-deep text-sm font-medium hover:bg-ember hover:text-deep transition-colors duration-150"
          >
            <span>Start a project</span>
            <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[rgba(239,233,222,0.12)] text-ink hover:bg-elevated transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-surface border-b border-[rgba(239,233,222,0.1)] px-5 py-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[rgba(239,233,222,0.08)] font-mono text-xs text-ink-muted tabular-nums">
            <span>Timecode</span>
            <span className="text-ink">{timecode} · 24fps</span>
          </div>
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base text-ink-secondary hover:text-ink transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-ink text-deep text-sm font-medium"
            >
              <span>Start a project</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
