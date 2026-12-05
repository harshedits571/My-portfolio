"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { FileText, Play } from "lucide-react";
import { STATS } from "@/data/portfolio";
import { useLiveProfile } from "@/lib/useLiveProfile";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection() {
  const profile = useLiveProfile();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rx = useSpring(rawRx, { stiffness: 90, damping: 22, mass: 0.6 });
  const ry = useSpring(rawRy, { stiffness: 90, damping: 22, mass: 0.6 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-ny * 4.5);
    rawRy.set(nx * 5.5);
  };

  const handleMouseLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[92vh] flex flex-col justify-between pt-28 pb-12 sm:pt-36 sm:pb-16 border-b border-[rgba(239,233,222,0.08)] overflow-hidden"
    >
      {/* Full-bleed studio scene with scroll-linked depth & spring tilt */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{ perspective: "1200px" }}
      >
        <motion.div
          className="w-full h-full will-change-transform"
          style={{
            rotateX: rx,
            rotateY: ry,
            scale: bgScale,
            y: bgY,
          }}
        >
          <img
            src="/images/hero-cinema.jpg"
            alt="Cinema prime lens and film reel on a dark slate editing desk"
            className="w-full h-full object-cover object-right opacity-85"
          />
        </motion.div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #161513 0%, rgba(22,21,19,0.88) 42%, rgba(22,21,19,0.28) 78%, rgba(22,21,19,0.45) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(22,21,19,0.55) 0%, transparent 25%, transparent 72%, #161513 100%)",
          }}
        />
      </div>

      {/* Main editorial copy with smooth masked entrance */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8 my-auto will-change-transform"
      >
        <div className="max-w-2xl">
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.75, ease: EASE }}
              className="font-display text-[40px] sm:text-[56px] lg:text-[72px] font-normal tracking-[-0.025em] leading-[1.03] text-ink"
            >
              {profile.headline}
            </motion.h1>
          </div>

          <motion.p
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
            className="mt-6 text-base sm:text-[19px] text-ink-secondary leading-[1.55] max-w-[36rem]"
          >
            {profile.subheadline}
          </motion.p>

          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="#work"
              className="inline-flex items-center gap-2 h-12 px-5 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors duration-200 active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current" strokeWidth={1.5} />
              <span>View selected cuts</span>
            </a>

            <Link
              href="/cv"
              className="inline-flex items-center gap-2 h-12 px-5 rounded-lg bg-surface/90 border border-[rgba(239,233,222,0.14)] text-ink text-sm font-medium hover:bg-elevated transition-colors duration-200 active:scale-[0.98]"
            >
              <FileText className="w-4 h-4 text-ink-secondary" strokeWidth={1.5} />
              <span>View CV</span>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom quiet metadata row */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
        className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8 pt-12"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-[rgba(239,233,222,0.1)]">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <div className="text-2xl sm:text-[28px] font-medium text-ink tabular-nums leading-none">
                {stat.value}
              </div>
              <div className="mt-2 text-xs text-ink-muted">{stat.label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
