"use client";

import { useEffect, useMemo, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  Play,
  ArrowUpRight,
  X,
  Film,
  Smartphone,
  Image as ImageIcon,
  Globe,
} from "lucide-react";
import { PROJECTS, ProjectFormat, ProjectItem } from "@/data/portfolio";
import { fetchProjectsFromFirestore } from "@/lib/portfolioStore";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type FilterValue = "all" | ProjectFormat;

function FormatIcon({ format }: { format: ProjectFormat }) {
  if (format === "vertical") {
    return <Smartphone className="w-4 h-4" strokeWidth={1.5} />;
  }
  if (format === "design") {
    return <ImageIcon className="w-4 h-4" strokeWidth={1.5} />;
  }
  if (format === "web") {
    return <Globe className="w-4 h-4" strokeWidth={1.5} />;
  }
  return <Film className="w-4 h-4" strokeWidth={1.5} />;
}

function getEmbedConfig(
  url?: string
): { kind: "video" | "iframe"; src: string } | null {
  if (!url) return null;

  if (
    /\.(mp4|webm|mov)(\?.*)?$/i.test(url) ||
    (url.includes("res.cloudinary.com") && url.includes("/video/upload/"))
  ) {
    return { kind: "video", src: url };
  }

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return {
      kind: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  // Google Drive
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch) {
    return {
      kind: "iframe",
      src: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    };
  }

  // Canva watch / edit / view links -> embed mode
  const canvaMatch = url.match(
    /https:\/\/www\.canva\.com\/design\/([^/]+)\/([^/]+)/
  );
  if (canvaMatch) {
    return {
      kind: "iframe",
      src: `https://www.canva.com/design/${canvaMatch[1]}/${canvaMatch[2]}/watch?embed`,
    };
  }

  return { kind: "iframe", src: url };
}

export function ProjectsSection() {
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [filter, setFilter] = useState<FilterValue>("all");
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  useEffect(() => {
    let active = true;
    fetchProjectsFromFirestore()
      .then((remote) => {
        if (active && remote.length > 0) {
          setProjects(remote);
        }
      })
      .catch(() => {
        // Keep static fallback if Firestore rules/network are not yet ready
      });
    return () => {
      active = false;
    };
  }, []);

  const videoAndDesignProjects = useMemo(
    () => projects.filter((p) => p.format !== "web" && !p.hidden),
    [projects]
  );

  const filters = useMemo(
    () => [
      {
        value: "all" as FilterValue,
        label: "All work",
        count: videoAndDesignProjects.length,
      },
      {
        value: "landscape" as FilterValue,
        label: "Documentary & landscape",
        count: videoAndDesignProjects.filter((p) => p.format === "landscape")
          .length,
      },
      {
        value: "vertical" as FilterValue,
        label: "Vertical reels",
        count: videoAndDesignProjects.filter((p) => p.format === "vertical")
          .length,
      },
      {
        value: "design" as FilterValue,
        label: "Design & thumbnails",
        count: videoAndDesignProjects.filter((p) => p.format === "design")
          .length,
      },
    ],
    [videoAndDesignProjects]
  );

  const filtered = useMemo(() => {
    if (filter === "all") return videoAndDesignProjects;
    return videoAndDesignProjects.filter((p) => p.format === filter);
  }, [filter, videoAndDesignProjects]);

  const landscapeItems = filtered.filter((p) => p.format === "landscape");
  const verticalItems = filtered.filter((p) => p.format === "vertical");
  const designItems = filtered.filter((p) => p.format === "design");

  return (
    <section
      id="work"
      className="py-20 sm:py-28 border-b border-[rgba(239,233,222,0.08)]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        {/* Header & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-ink">
              Selected work
            </h2>
            <p className="mt-3 text-[15px] text-ink-secondary max-w-[50ch]">
              Widescreen 16:9 documentaries, 9:16 vertical reels, and key art
              presented in their native delivery aspect ratios.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter projects by format"
          >
            {filters.map((tab) => {
              const active = filter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.value)}
                  className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm border transition-colors duration-150 ${active
                    ? "bg-ink text-deep border-ink font-medium"
                    : "bg-surface text-ink-secondary border-[rgba(239,233,222,0.1)] hover:border-[rgba(239,233,222,0.2)] hover:text-ink"
                    }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${active ? "text-deep/70" : "text-ink-muted"
                      }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Documentary & Landscape 16:9 */}
        {landscapeItems.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-[rgba(239,233,222,0.08)]">
              <span className="text-sm font-medium text-ink">
                Documentary & landscape cuts
              </span>
              <span className="font-mono text-xs text-ink-muted">
                16:9 widescreen
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {landscapeItems.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={idx}
                  onSelect={setSelected}
                />
              ))}
            </div>
          </div>
        )}

        {/* Vertical Reels 9:16 */}
        {verticalItems.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-[rgba(239,233,222,0.08)]">
              <span className="text-sm font-medium text-ink">
                Vertical reels & motion edits
              </span>
              <span className="font-mono text-xs text-ink-muted">
                9:16 portrait
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
              {verticalItems.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={idx}
                  onSelect={setSelected}
                />
              ))}
            </div>
          </div>
        )}

        {/* Design & Thumbnails */}
        {designItems.length > 0 && (
          <div>
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-[rgba(239,233,222,0.08)]">
              <span className="text-sm font-medium text-ink">
                Thumbnails, posters & key art
              </span>
              <span className="font-mono text-xs text-ink-muted">
                Visual design
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {designItems.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={idx}
                  onSelect={setSelected}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selected && (() => {
          const embed = getEmbedConfig(selected.watchUrl);
          const isVertical = selected.aspectRatio === "9:16";

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
              onClick={() => setSelected(null)}
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.25, ease: EASE }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-3xl my-auto rounded-2xl bg-surface border border-[rgba(239,233,222,0.14)] overflow-hidden"
              >
                <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(239,233,222,0.08)]">
                  <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                    <FormatIcon format={selected.format} />
                    <span>{selected.aspectRatio}</span>
                    {selected.duration && <span>· {selected.duration}</span>}
                    {selected.fps && <span>· {selected.fps}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="p-1.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-elevated transition-colors"
                    aria-label="Close project details"
                  >
                    <X className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>

                {/* In-UI Embedded Video Player or Artwork Preview */}
                {embed ? (
                  <div className="bg-deep border-b border-[rgba(239,233,222,0.08)] flex items-center justify-center p-3 sm:p-4">
                    <div
                      className={`w-full overflow-hidden rounded-lg bg-black ${isVertical
                        ? "max-w-[300px] aspect-[9/16] max-h-[62vh]"
                        : "aspect-video max-h-[62vh]"
                        }`}
                    >
                      {embed.kind === "video" ? (
                        <video
                          src={embed.src}
                          controls
                          autoPlay
                          playsInline
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <iframe
                          src={embed.src}
                          title={selected.title}
                          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      )}
                    </div>
                  </div>
                ) : selected.thumbnail ? (
                  <div className="bg-deep border-b border-[rgba(239,233,222,0.08)] max-h-[360px] overflow-hidden flex items-center justify-center p-3">
                    <img
                      src={selected.thumbnail}
                      alt={selected.title}
                      className="w-full h-full object-contain max-h-[340px] rounded-lg"
                    />
                  </div>
                ) : null}

                <div className="p-6 sm:p-8">
                  <div className="text-xs text-ember mb-1.5">
                    {selected.category} · {selected.year}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-normal text-ink">
                    {selected.title}
                  </h3>

                  <p className="mt-3 text-[15px] text-ink-secondary leading-relaxed">
                    {selected.summary}
                  </p>

                  <div className="mt-5 pt-5 border-t border-[rgba(239,233,222,0.08)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-ink-muted">Deliverable</div>
                      <div className="text-sm text-ink mt-1">
                        {selected.deliverable}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-ink-muted">Tools</div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {selected.tools.map((tool) => (
                          <span
                            key={tool}
                            className="px-2.5 py-1 rounded-md bg-elevated border border-[rgba(239,233,222,0.08)] text-xs text-ink-secondary"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="h-10 px-4 rounded-lg bg-elevated border border-[rgba(239,233,222,0.12)] text-sm text-ink hover:border-[rgba(239,233,222,0.24)] transition-colors"
                    >
                      Close
                    </button>

                    {selected.format === "web" && selected.liveUrl ? (
                      <a
                        href={selected.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors"
                      >
                        <span>Visit live website</span>
                        <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                      </a>
                    ) : selected.watchUrl ? (
                      <a
                        href={selected.watchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
                      >
                        <span>Open source link</span>
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </a>
                    ) : (
                      <a
                        href="#contact"
                        onClick={() => setSelected(null)}
                        className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-ember text-deep text-sm font-medium hover:bg-[#e38648] transition-colors"
                      >
                        <span>
                          {selected.format === "web"
                            ? "Request live demo"
                            : "Request private screener"}
                        </span>
                        <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </section>
  );
}

function ProjectCard({
  project,
  index,
  onSelect,
}: {
  project: ProjectItem;
  index: number;
  onSelect: (p: ProjectItem) => void;
}) {
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rx = useSpring(rawRx, { stiffness: 160, damping: 24, mass: 0.4 });
  const ry = useSpring(rawRy, { stiffness: 160, damping: 24, mass: 0.4 });

  const aspectClass =
    project.aspectRatio === "9:16"
      ? "aspect-[9/16]"
      : project.aspectRatio === "4:5"
        ? "aspect-[4/5]"
        : "aspect-video";

  const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    rawRx.set(-ny * 5);
    rawRy.set(nx * 5);
  };

  const cardEmbed = !project.thumbnail ? getEmbedConfig(project.watchUrl) : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.55,
        delay: Math.min(index * 0.05, 0.25),
        ease: EASE,
      }}
      className="group flex flex-col rounded-2xl bg-surface border border-[rgba(239,233,222,0.08)] hover:border-[rgba(239,233,222,0.2)] transition-colors duration-300 overflow-hidden"
      style={{ perspective: "1000px" }}
    >
      <motion.button
        type="button"
        onClick={() => onSelect(project)}
        onMouseMove={onMove}
        onMouseLeave={() => {
          rawRx.set(0);
          rawRy.set(0);
        }}
        className={`relative w-full ${aspectClass} bg-deep overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ember will-change-transform`}
        style={{
          rotateX: rx,
          rotateY: ry,
        }}
      >
        {project.thumbnail ? (
          <>
            <img
              src={project.thumbnail}
              alt={project.title}
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(18,17,15,0.45) 0%, transparent 40%, rgba(18,17,15,0.65) 100%)",
              }}
            />
            {project.format !== "design" && project.format !== "web" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-11 h-11 rounded-full bg-deep/80 border border-[rgba(239,233,222,0.2)] flex items-center justify-center text-ink group-hover:bg-ember group-hover:text-deep group-hover:border-ember transition-colors duration-150">
                  <Play className="w-4 h-4 fill-current ml-0.5" strokeWidth={1.5} />
                </div>
              </div>
            )}
          </>
        ) : cardEmbed ? (
          <>
            {cardEmbed.kind === "video" ? (
              <video
                src={cardEmbed.src}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover pointer-events-none"
              />
            ) : (
              <iframe
                src={cardEmbed.src}
                title={project.title}
                loading="lazy"
                tabIndex={-1}
                className="w-full h-full border-0 pointer-events-none"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(18,17,15,0.35) 0%, transparent 35%, rgba(18,17,15,0.45) 100%)",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-deep/80 border border-[rgba(239,233,222,0.2)] flex items-center justify-center text-ink group-hover:bg-ember group-hover:text-deep group-hover:border-ember transition-colors duration-150">
                <Play className="w-4 h-4 fill-current ml-0.5" strokeWidth={1.5} />
              </div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 bg-deep flex flex-col justify-between p-4">
            <div className="h-px w-full bg-[rgba(239,233,222,0.06)] mt-8" />
            <div className="flex items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-elevated border border-[rgba(239,233,222,0.14)] flex items-center justify-center text-ink group-hover:bg-ember group-hover:text-deep group-hover:border-ember transition-colors duration-150">
                {project.format === "web" ? (
                  <Globe className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" strokeWidth={1.5} />
                )}
              </div>
            </div>
            <div className="h-px w-full bg-[rgba(239,233,222,0.06)] mb-6" />
          </div>
        )}

        {/* Clean top metadata */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between font-mono text-xs text-ink-secondary">
          <span className="px-2 py-0.5 rounded bg-deep/80 border border-[rgba(239,233,222,0.1)]">
            {project.aspectRatio}
          </span>
          {project.duration && (
            <span className="px-2 py-0.5 rounded bg-deep/80 border border-[rgba(239,233,222,0.1)] tabular-nums">
              {project.duration}
            </span>
          )}
        </div>
      </motion.button>

      {/* Card copy */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-xs text-ink-muted">{project.category}</div>
          <h3 className="mt-1 text-base font-medium text-ink leading-snug">
            {project.title}
          </h3>
          <p className="mt-2 text-sm text-ink-secondary line-clamp-2 leading-relaxed">
            {project.summary}
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[rgba(239,233,222,0.06)] flex items-center justify-between gap-2">
          <span className="text-xs text-ink-muted truncate">
            {project.tools.slice(0, 2).join(" · ")}
          </span>
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="text-xs font-medium text-ink hover:text-ember transition-colors shrink-0"
          >
            Inspect
          </button>
        </div>
      </div>
    </motion.article>
  );
}
