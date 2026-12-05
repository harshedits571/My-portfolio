import Link from "next/link";
import { PROFILE } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="border-t border-[rgba(239,233,222,0.08)] py-10">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-ink">{PROFILE.brand}</span>
          <span className="text-xs text-ink-muted">
            © 2026 {PROFILE.name}. All rights reserved.
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs text-ink-secondary">
          <a href="#about" className="hover:text-ink transition-colors">
            About
          </a>
          <a href="#work" className="hover:text-ink transition-colors">
            Work
          </a>
          <a href="#services" className="hover:text-ink transition-colors">
            Services
          </a>
          <Link href="/cv" className="hover:text-ember transition-colors">
            CV
          </Link>
        </div>
      </div>
    </footer>
  );
}
