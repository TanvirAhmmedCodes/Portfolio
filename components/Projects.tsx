"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GithubRepo, getRepos, formatRelativeTime } from "@/lib/github";
import { manualProjects, Project } from "@/lib/projects";
import { sound } from "@/lib/audio";
import SpotlightCard from "@/components/ui/SpotlightCard";
import {
  Search,
  X,
  ExternalLink,
  Star,
  GitFork,
  Sparkles,
  Info,
  ArrowUpRight,
  Code2,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F7DF1E",
  Python: "#3572A5",
  "C++": "#F34B7D",
  C: "#A8B9CC",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Markdown: "#00D9FF",
};

type SortMode = "curated" | "recent" | "stars";

export default function Projects() {
  const [githubRepos, setGithubRepos] = useState<GithubRepo[]>([]);
  const [repoMap, setRepoMap] = useState<Map<string, GithubRepo>>(new Map());
  const [customProjects, setCustomProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortMode, setSortMode] = useState<SortMode>("curated");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState<boolean>(false);
  const INITIAL_VISIBLE_COUNT = 6;

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getRepos().catch(() => []),
      fetch("/api/owner-data").then((r) => r.json()).catch(() => null),
    ])
      .then(([repos, ownerData]) => {
        if (cancelled) return;
        const map = new Map<string, GithubRepo>();
        repos.forEach((r) => map.set(r.name.toLowerCase(), r));
        setRepoMap(map);
        setGithubRepos(repos);
        if (ownerData?.projects && Array.isArray(ownerData.projects)) {
          const extras = ownerData.projects.filter(
            (p: Project) => !manualProjects.some((m) => m.id === p.id),
          );
          setCustomProjects(extras);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeModalProject) {
        setActiveModalProject(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModalProject]);

  const allProjects = useMemo(() => {
    const combinedBase = [...manualProjects, ...customProjects];
    const list = combinedBase.map((p) => {
      const repoKey = p.repo.split("/").pop()?.toLowerCase() ?? "";
      const gh = repoMap.get(repoKey);
      return {
        ...p,
        githubData: gh,
        stars: gh?.stargazers_count ?? 0,
        forks: gh?.forks_count ?? 0,
        pushedAt: gh?.pushed_at ?? gh?.updated_at,
      };
    });

    // Automatically surface newly pushed public GitHub repos (like Portfolio)
    githubRepos.forEach((repo) => {
      const exists = list.some((p) => p.repo.toLowerCase().endsWith(`/${repo.name.toLowerCase()}`));
      if (!exists && repo.name.toLowerCase() !== "tanvirahmmedcodes") {
        list.push({
          id: repo.name,
          title: repo.name.replace(/[-_]/g, " "),
          tagline: repo.description ?? "Live Synced GitHub Repository",
          description: repo.description ?? "Open source repository synced automatically from GitHub.",
          repo: repo.html_url,
          demo: repo.homepage || undefined,
          language: repo.language ?? "Code",
          category: "Systems & Web",
          tags: repo.topics?.length ? repo.topics : [repo.language ?? "Open Source", "Live GitHub"],
          featured: false,
          order: 50,
          highlight: `Synced · ${formatRelativeTime(repo.pushed_at)}`,
          githubData: repo,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          pushedAt: repo.pushed_at,
        });
      }
    });

    return list;
  }, [repoMap, githubRepos, customProjects]);

  const categories = ["All", "AI & Healthcare", "AgriTech & IoT", "Systems & Web", "Learning & Tools"];

  const filteredProjects = useMemo(() => {
    const list = allProjects.filter((p) => {
      const matchCat = selectedCategory === "All" || p.category === selectedCategory;
      const matchSearch =
        searchQuery === "" ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.language.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortMode === "recent") {
        const ta = a.pushedAt ? new Date(a.pushedAt).getTime() : 0;
        const tb = b.pushedAt ? new Date(b.pushedAt).getTime() : 0;
        return tb - ta;
      }
      if (sortMode === "stars") {
        if ((b.stars ?? 0) !== (a.stars ?? 0)) return (b.stars ?? 0) - (a.stars ?? 0);
      }
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return (a.order ?? 99) - (b.order ?? 99);
    });
  }, [allProjects, selectedCategory, searchQuery, sortMode]);

  const displayedProjects = useMemo(() => {
    if (showAll || searchQuery.trim() !== "" || sortMode === "recent") {
      return filteredProjects;
    }
    return filteredProjects.slice(0, INITIAL_VISIBLE_COUNT);
  }, [filteredProjects, showAll, searchQuery, sortMode]);

  return (
    <section id="projects" className="relative bg-[#08090B] py-28 md:py-36 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-8 border-b border-white/[0.08] gap-6">
          <div>
            <div className="font-mono text-xs text-[#00D9FF] uppercase tracking-[0.25em] mb-3 flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              <span>01 // SELECTED WORK &amp; REPOSITORIES</span>
            </div>
            <h2 className="font-display font-black text-4xl md:text-6xl text-white tracking-tight uppercase">
              Ideas Into Reality<span className="text-[#00D9FF]">.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs text-white/50 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
              <span>
                {loading ? "Syncing Repositories..." : `${filteredProjects.length} Verified Repositories`}
              </span>
            </span>
            <a
              href="https://github.com/TanvirAhmmedCodes?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sound.playClick()}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#00D9FF] hover:text-white transition-colors"
            >
              <span>ALL ON GITHUB</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Filter Controls, Sort Mode & Search */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 mb-12">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory(cat);
                }}
                className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#00D9FF] text-[#08090B] font-bold shadow-[0_0_15px_rgba(0,217,255,0.4)]"
                    : "bg-[#111418] text-white/60 hover:text-white hover:bg-white/[0.05] border border-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Sort Switcher */}
            <div className="inline-flex items-center rounded-full bg-[#111418] border border-white/10 p-1">
              {(
                [
                  { id: "curated", label: "Curated" },
                  { id: "recent", label: "Latest Pushed" },
                  { id: "stars", label: "Top Starred" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    sound.playClick();
                    setSortMode(opt.id);
                  }}
                  className={`px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                    sortMode === opt.id
                      ? "bg-[#00D9FF]/15 text-[#00D9FF] font-bold border border-[#00D9FF]/35"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative min-w-[250px] flex-1 sm:flex-none">
              <input
                type="text"
                aria-label="Search projects, tags, or technologies"
                placeholder="Search projects, tags, tech..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 pl-10 pr-9 rounded-full bg-[#111418] border border-white/10 text-xs font-mono text-white placeholder-white/40 focus:outline-none focus:border-[#00D9FF] transition-colors"
              />
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Project Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedProjects.map((project, index) => {
            const indexStr = (index + 1).toString().padStart(2, "0");
            const stars = project.githubData?.stargazers_count ?? project.stars ?? 0;
            const forks = project.githubData?.forks_count ?? 0;
            const langColor = LANG_COLORS[project.language] || "#00D9FF";

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.07 }}
                className="h-full"
              >
                <SpotlightCard className="group h-full rounded-2xl bg-[#111418] border border-white/[0.08] hover:border-[#00D9FF]/50 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_16px_45px_rgba(0,217,255,0.12)]">
                  <div className="p-6 pb-0">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-display font-black text-2xl text-[#00D9FF] group-hover:scale-105 transition-transform">
                        {indexStr}
                      </span>
                      <div className="flex items-center gap-2">
                        {project.pushedAt && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 font-mono text-[10px] text-white/55">
                            <Clock className="w-2.5 h-2.5 text-[#00D9FF]" />
                            {formatRelativeTime(project.pushedAt)}
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full bg-[#08090B] border border-white/10 font-mono text-[10px] text-white/70 uppercase tracking-widest">
                          {project.category}
                        </span>
                      </div>
                    </div>

                    {project.highlight && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#00D9FF]/10 border border-[#00D9FF]/30 font-mono text-[10px] text-[#00D9FF] font-semibold mb-3">
                        <Sparkles className="w-3 h-3" />
                        <span>{project.highlight}</span>
                      </div>
                    )}

                    <h3 className="font-display font-black text-xl text-white group-hover:text-[#00D9FF] transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="font-mono text-xs text-white/50 mb-4 line-clamp-1">
                      {project.tagline}
                    </p>

                    <p className="text-sm text-[#A7ABB3] font-light leading-relaxed mb-6 line-clamp-3">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-md bg-[#08090B] border border-white/5 text-[11px] font-mono text-white/60"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-[#08090B]/60 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-3 text-white/50">
                      <span className="flex items-center gap-1.5 text-white/75 font-semibold">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: langColor, boxShadow: `0 0 8px ${langColor}` }}
                        />
                        {project.language}
                      </span>

                      <span className="flex items-center gap-1 text-white/40" title="GitHub Stars">
                        <Star className="w-3 h-3 text-[#00D9FF]/80 fill-[#00D9FF]/20" />
                        <span>{stars}</span>
                      </span>

                      {forks > 0 && (
                        <span className="flex items-center gap-1 text-white/40" title="GitHub Forks">
                          <GitFork className="w-3 h-3 text-white/40" />
                          <span>{forks}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {project.demo && (
                        <a
                          href={project.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playClick();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#00D9FF]/40 text-[#00D9FF] hover:bg-[#00D9FF] hover:text-[#08090B] transition-all duration-200"
                          title="Live Demo"
                        >
                          <span>DEMO</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                        }}
                        className="p-1.5 rounded text-white/60 hover:text-white transition-colors"
                        title="View GitHub Repository"
                        aria-label={`View ${project.title} on GitHub`}
                      >
                        <GithubIcon className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => {
                          sound.playClick();
                          setActiveModalProject(project);
                        }}
                        className="p-1.5 rounded text-white/60 hover:text-[#00D9FF] transition-colors cursor-pointer"
                        title="Inspect Details"
                        aria-label={`Inspect ${project.title} details`}
                      >
                        <Info className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* View All / Show Less Toggle */}
        {filteredProjects.length > INITIAL_VISIBLE_COUNT && searchQuery.trim() === "" && sortMode !== "recent" && (
          <div className="mt-14 flex flex-col items-center justify-center">
            <button
              onClick={() => {
                sound.playClick();
                setShowAll((prev) => !prev);
              }}
              className="group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#111418] border border-white/10 hover:border-[#00D9FF] text-white hover:text-[#00D9FF] font-mono text-xs uppercase tracking-widest font-semibold transition-all duration-300 shadow-[0_4px_25px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(0,217,255,0.25)] hover:-translate-y-0.5 cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[#00D9FF] animate-pulse" />
              <span>
                {showAll
                  ? `Show Featured Highlights (Top ${INITIAL_VISIBLE_COUNT})`
                  : `View All Projects (${filteredProjects.length})`}
              </span>
              {showAll ? (
                <ChevronUp className="w-4 h-4 text-[#00D9FF] transition-transform group-hover:-translate-y-0.5" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#00D9FF] transition-transform group-hover:translate-y-0.5" />
              )}
            </button>
            <p className="font-mono text-[11px] text-white/40 mt-3">
              {showAll
                ? `Displaying all ${filteredProjects.length} curated & open-source repositories`
                : `Showing ${INITIAL_VISIBLE_COUNT} curated highlights · ${filteredProjects.length - INITIAL_VISIBLE_COUNT} more available`}
            </p>
          </div>
        )}

        {filteredProjects.length === 0 && (
          <div className="text-center py-20 border border-white/5 rounded-2xl bg-[#111418]">
            <p className="font-mono text-sm text-white/50">No projects match your filter or search query.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 px-4 py-2 rounded-full bg-[#00D9FF] text-[#08090B] font-mono text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* PROJECT INSPECTION MODAL */}
      <AnimatePresence>
        {activeModalProject && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/85 backdrop-blur-md"
            onClick={() => setActiveModalProject(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeModalProject.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-[#111418] border border-[#00D9FF]/40 rounded-2xl p-6 md:p-8 shadow-[0_0_50px_rgba(0,217,255,0.2)] overflow-hidden"
            >
              <div className="flex items-start justify-between pb-4 border-b border-white/10 mb-6">
                <div>
                  <span className="font-mono text-xs text-[#00D9FF] uppercase tracking-widest">
                    {activeModalProject.category}
                  </span>
                  <h3 className="font-display font-black text-2xl md:text-3xl text-white mt-1">
                    {activeModalProject.title}
                  </h3>
                  <p className="font-mono text-xs text-white/50 mt-1">
                    {activeModalProject.tagline}
                  </p>
                </div>
                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveModalProject(null);
                  }}
                  aria-label="Close project modal"
                  className="p-2 rounded-lg bg-[#08090B] border border-white/10 text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-mono text-xs uppercase text-[#00D9FF] tracking-wider mb-2">
                    Project Overview &amp; Architecture
                  </h4>
                  <p className="text-sm text-[#A7ABB3] leading-relaxed">
                    {activeModalProject.description}
                  </p>
                </div>

                {activeModalProject.highlight && (
                  <div className="p-3.5 rounded-xl bg-[#00D9FF]/10 border border-[#00D9FF]/30 font-mono text-xs text-[#00D9FF] flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    <span>
                      <strong>Recognition:</strong> {activeModalProject.highlight}
                    </span>
                  </div>
                )}

                <div>
                  <h4 className="font-mono text-xs uppercase text-white/50 tracking-wider mb-2">
                    Tech Stack &amp; Tools
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeModalProject.tags.map((t) => (
                      <span
                        key={t}
                        className="px-3 py-1 rounded-md bg-[#08090B] border border-white/10 text-xs font-mono text-white/80"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/10">
                  <a
                    href={activeModalProject.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#00D9FF] text-[#08090B] font-display font-bold text-xs uppercase tracking-wider hover:bg-[#38e1ff] transition-all"
                  >
                    <GithubIcon className="w-4 h-4" />
                    <span>View on GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>

                  {activeModalProject.demo && (
                    <a
                      href={activeModalProject.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-white/20 text-white font-display font-bold text-xs uppercase tracking-wider hover:border-[#00D9FF] hover:text-[#00D9FF] transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Launch Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
