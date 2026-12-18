"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, Check, Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { useLiveProfile } from "@/lib/useLiveProfile";

export function ContactSection() {
  const profile = useLiveProfile();
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [format, setFormat] = useState("Documentary / 16:9");
  const [message, setMessage] = useState("");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Project Inquiry (${format}) — from ${name || "Client"}`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nFormat: ${format}\n\nProject details:\n${message}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left: Direct contact info */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-ink">
              Start a project
            </h2>
            <p className="mt-4 text-[15px] text-ink-secondary leading-relaxed">
              Share your footage, timeline, and format goals. Available for
              documentary edits, vertical reel retainers, and motion graphics
              packages.
            </p>

            <div className="mt-8 space-y-3">
              <div className="rounded-xl bg-surface border border-[rgba(239,233,222,0.08)] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Mail
                    className="w-4 h-4 text-ink-muted shrink-0"
                    strokeWidth={1.5}
                  />
                  <div className="min-w-0">
                    <div className="text-xs text-ink-muted">Email</div>
                    <div className="text-sm text-ink truncate">
                      {profile.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-elevated border border-[rgba(239,233,222,0.1)] text-xs text-ink-secondary hover:text-ink transition-colors shrink-0"
                >
                  {copied ? (
                    <>
                      <Check
                        className="w-3.5 h-3.5 text-ember"
                        strokeWidth={1.5}
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                className="rounded-xl bg-surface border border-[rgba(239,233,222,0.08)] p-4 flex items-center gap-3 hover:border-[rgba(239,233,222,0.18)] transition-colors"
              >
                <Phone
                  className="w-4 h-4 text-ink-muted shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs text-ink-muted">Phone / WhatsApp</div>
                  <div className="text-sm text-ink tabular-nums">
                    {profile.phone}
                  </div>
                </div>
              </a>

              <div className="rounded-xl bg-surface border border-[rgba(239,233,222,0.08)] p-4 flex items-center gap-3">
                <MapPin
                  className="w-4 h-4 text-ink-muted shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="text-xs text-ink-muted">Location</div>
                  <div className="text-sm text-ink">{profile.location}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Project Brief Form */}
          <div className="lg:col-span-7">
            {mounted ? (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 sm:p-8 space-y-5"
              >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5" suppressHydrationWarning>
                <div suppressHydrationWarning>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs text-ink-secondary mb-2"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-ember transition-colors"
                  />
                </div>

                <div suppressHydrationWarning>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs text-ink-secondary mb-2"
                  >
                    Your email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@studio.com"
                    className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-ember transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-format"
                  className="block text-xs text-ink-secondary mb-2"
                >
                  Video format
                </label>
                <select
                  id="contact-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink focus:outline-none focus:border-ember transition-colors"
                >
                  <option value="Documentary / 16:9">
                    Documentary / Landscape (16:9)
                  </option>
                  <option value="Vertical Reels / 9:16">
                    Vertical Reels / Shorts (9:16)
                  </option>
                  <option value="3D Motion & VFX">3D Camera & VFX</option>
                  <option value="Thumbnails & Design">
                    Thumbnails & Key Art Design
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs text-ink-secondary mb-2"
                >
                  Project brief
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share footage length, references, and target deadline"
                  className="w-full p-4 rounded-lg bg-canvas border border-[rgba(239,233,222,0.1)] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-ember transition-colors resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors active:scale-[0.98]"
                >
                  <span>Send project brief</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </button>

                {submitted && (
                  <span className="text-xs text-ember">
                    Opening your email client with the project brief
                  </span>
                )}
              </div>
              </form>
            ) : (
              <div className="rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] p-6 sm:p-8 h-[412px]" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
