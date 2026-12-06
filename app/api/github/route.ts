import { NextResponse } from "next/server";
import { GITHUB_USERNAME, type GithubEvent, type GithubRepo, type GithubUser } from "@/lib/github";

const GITHUB_API = "https://api.github.com";
const CACHE_TTL_MS = 60 * 1000; // 60s fresh cache for rapid sync

interface GithubSnapshot {
  user: GithubUser | null;
  repos: GithubRepo[];
  events: GithubEvent[];
  syncedAt: string;
  authenticated: boolean;
  rateLimited: boolean;
  error?: string;
}

let cachedSnapshot: { data: GithubSnapshot; ts: number } | null = null;

async function ghFetch<T>(path: string): Promise<{ data: T | null; rateLimited: boolean; status: number }> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "tanvir-portfolio-server",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${GITHUB_API}${path}`, {
    headers,
    cache: "no-store",
  });

  if (res.status === 403 || res.status === 429) {
    return { data: null, rateLimited: true, status: res.status };
  }
  if (!res.ok) {
    return { data: null, rateLimited: false, status: res.status };
  }
  const data = (await res.json()) as T;
  return { data, rateLimited: false, status: res.status };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get("refresh") === "1";
  const now = Date.now();

  if (!forceRefresh && cachedSnapshot && now - cachedSnapshot.ts < CACHE_TTL_MS) {
    return NextResponse.json(cachedSnapshot.data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  }

  try {
    // Use sort=pushed so newly pushed repos (e.g. Portfolio) immediately appear first
    const [userRes, reposRes, eventsRes] = await Promise.all([
      ghFetch<GithubUser>(`/users/${GITHUB_USERNAME}`),
      ghFetch<GithubRepo[]>(`/users/${GITHUB_USERNAME}/repos?sort=pushed&direction=desc&per_page=100&type=owner`),
      ghFetch<GithubEvent[]>(`/users/${GITHUB_USERNAME}/events/public?per_page=20`),
    ]);

    const rateLimited = userRes.rateLimited || reposRes.rateLimited || eventsRes.rateLimited;
    const repos = (reposRes.data ?? [])
      .filter((r) => !r.fork && !r.archived)
      .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime());

    const snapshot: GithubSnapshot = {
      user: userRes.data ?? cachedSnapshot?.data.user ?? null,
      repos: repos.length > 0 ? repos : (cachedSnapshot?.data.repos ?? []),
      events:
        eventsRes.data && eventsRes.data.length > 0
          ? eventsRes.data
          : (cachedSnapshot?.data.events ?? []),
      syncedAt: new Date().toISOString(),
      authenticated: Boolean(process.env.GITHUB_TOKEN?.trim()),
      rateLimited,
      ...(rateLimited
        ? {
            error:
              "GitHub API rate limit reached. Configure GITHUB_TOKEN on the server for 5,000 requests/hour.",
          }
        : {}),
    };

    if (!rateLimited && (userRes.data || repos.length > 0)) {
      cachedSnapshot = { data: snapshot, ts: now };
    }

    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": forceRefresh
          ? "no-store, max-age=0"
          : "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  } catch (err) {
    console.error("GitHub API route error:", err);
    if (cachedSnapshot) {
      return NextResponse.json({
        ...cachedSnapshot.data,
        error: "Served from cache due to temporary upstream network issue.",
      });
    }
    return NextResponse.json(
      {
        user: null,
        repos: [],
        events: [],
        syncedAt: new Date().toISOString(),
        authenticated: Boolean(process.env.GITHUB_TOKEN?.trim()),
        rateLimited: false,
        error: "Unable to reach GitHub REST API at this time.",
      },
      { status: 200 },
    );
  }
}
