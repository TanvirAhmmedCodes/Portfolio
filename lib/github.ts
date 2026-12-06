export const GITHUB_USERNAME = "TanvirAhmmedCodes";

export interface GithubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  html_url: string;
  location: string | null;
  company: string | null;
  twitter_username: string | null;
  blog: string | null;
}

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  created_at: string;
  fork: boolean;
  archived: boolean;
  topics: string[];
  size: number;
}

export interface GithubEvent {
  id: string;
  type: string;
  repo: {
    name: string;
    url: string;
  };
  created_at: string;
  payload?: {
    commits?: Array<{ message: string; sha: string }>;
    action?: string;
    ref?: string;
    ref_type?: string;
  };
}

export interface GithubSyncPayload {
  user: GithubUser | null;
  repos: GithubRepo[];
  events: GithubEvent[];
  syncedAt: string;
  authenticated: boolean;
  rateLimited: boolean;
  error?: string;
}

let clientPromise: Promise<GithubSyncPayload> | null = null;
let clientCached: { data: GithubSyncPayload; ts: number } | null = null;
const CLIENT_TTL = 60 * 1000;

export async function getGithubSnapshot(forceRefresh = false): Promise<GithubSyncPayload> {
  const now = Date.now();
  if (!forceRefresh && clientCached && now - clientCached.ts < CLIENT_TTL) {
    return clientCached.data;
  }
  if (!forceRefresh && clientPromise) {
    return clientPromise;
  }

  const url = forceRefresh ? "/api/github?refresh=1" : "/api/github";
  const req = fetch(url, { cache: forceRefresh ? "no-store" : "default" })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`GitHub proxy HTTP ${res.status}`);
      }
      const data = (await res.json()) as GithubSyncPayload;
      clientCached = { data, ts: Date.now() };
      return data;
    })
    .finally(() => {
      clientPromise = null;
    });

  if (!forceRefresh) {
    clientPromise = req;
  }
  return req;
}

export async function getGithubUser(forceRefresh = false): Promise<GithubUser | null> {
  const snap = await getGithubSnapshot(forceRefresh);
  return snap.user;
}

export async function getRepos(forceRefresh = false): Promise<GithubRepo[]> {
  const snap = await getGithubSnapshot(forceRefresh);
  return snap.repos;
}

export async function getPublicEvents(forceRefresh = false): Promise<GithubEvent[]> {
  const snap = await getGithubSnapshot(forceRefresh);
  return snap.events;
}
