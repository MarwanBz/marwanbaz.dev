import "server-only";

import { unstable_cache } from "next/cache";

import {
  OSS_CURATED_CONTRIBUTIONS,
  OSS_CURATED_PROJECTS,
  OSS_FALLBACK,
  OSS_GITHUB_USER,
} from "@/data/oss-fallback";
import type {
  OssActivity,
  OssContribution,
  OssContributionStatus,
  OssProject,
} from "@/lib/oss-types";

const GITHUB_API_BASE = "https://api.github.com";
const OSS_REVALIDATE_SECONDS = 60 * 60;

type GitHubSearchItem = {
  number?: number;
  title?: string;
  html_url?: string;
  state?: string;
  created_at?: string;
  repository_url?: string;
  pull_request?: { merged_at?: string | null };
};

type GitHubSearchResponse = {
  items?: GitHubSearchItem[];
};

type GitHubRepo = {
  name?: string;
  html_url?: string;
  description?: string | null;
  language?: string | null;
  pushed_at?: string | null;
};

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function githubHeaders() {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "marwanbaz.dev",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function fetchGitHubJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: githubHeaders(),
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`GitHub API responded with HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}

function searchKey(repo: string, number: number) {
  return `${repo}#${number}`;
}

function repoFromUrl(repositoryUrl: string | undefined) {
  return normalizeString(repositoryUrl?.split("/repos/")[1]);
}

function indexSearchItems(items: GitHubSearchItem[] | undefined) {
  const map = new Map<string, GitHubSearchItem>();

  for (const item of items ?? []) {
    const repo = repoFromUrl(item.repository_url);
    if (repo && typeof item.number === "number") {
      map.set(searchKey(repo, item.number), item);
    }
  }

  return map;
}

function mergeLiveContribution(
  curated: OssContribution,
  prs: Map<string, GitHubSearchItem>,
  issues: Map<string, GitHubSearchItem>
): OssContribution {
  const item = (curated.kind === "pr" ? prs : issues).get(
    searchKey(curated.repo, curated.number)
  );

  if (!item) {
    return curated;
  }

  const mergedAt = item.pull_request?.merged_at ?? null;
  let status: OssContributionStatus;

  if (curated.kind === "pr") {
    status = mergedAt ? "merged" : item.state === "open" ? "open" : "closed";
  } else {
    status = item.state === "open" ? "open" : "closed";
  }

  return {
    ...curated,
    title: normalizeString(item.title) || curated.title,
    url: isHttpUrl(item.html_url) ? item.html_url : curated.url,
    status,
    date:
      mergedAt || normalizeString(item.created_at) || curated.date,
  };
}

function mergeLiveProject(
  curated: OssProject,
  repos: Map<string, GitHubRepo>
): OssProject {
  const repo = repos.get(curated.name);

  if (!repo) {
    return curated;
  }

  return {
    ...curated,
    url: isHttpUrl(repo.html_url) ? repo.html_url : curated.url,
    description: normalizeString(repo.description) || curated.description,
    language: normalizeString(repo.language) || curated.language,
    pushedAt: normalizeString(repo.pushed_at) || curated.pushedAt,
  };
}

function summarizeMore(prs: Map<string, GitHubSearchItem>) {
  const curatedMerged = new Set(
    OSS_CURATED_CONTRIBUTIONS.filter((item) => item.kind === "pr").map(
      (item) => searchKey(item.repo, item.number)
    )
  );
  const repos = new Set<string>();
  let merged = 0;

  for (const [key, item] of prs) {
    if (!item.pull_request?.merged_at || curatedMerged.has(key)) {
      continue;
    }

    merged += 1;
    const repo = repoFromUrl(item.repository_url);
    if (repo) {
      repos.add(repo);
    }
  }

  return { moreMergedPrs: merged, moreRepos: repos.size };
}

async function fetchGitHubActivity(): Promise<OssActivity> {
  const prQuery = `author:${OSS_GITHUB_USER} type:pr -user:${OSS_GITHUB_USER}`;
  const issueQuery = `author:${OSS_GITHUB_USER} type:issue -user:${OSS_GITHUB_USER}`;

  const [prsResponse, issuesResponse, reposResponse] = await Promise.all([
    fetchGitHubJson<GitHubSearchResponse>(
      `${GITHUB_API_BASE}/search/issues?q=${encodeURIComponent(prQuery)}&per_page=100&sort=created&order=desc`
    ),
    fetchGitHubJson<GitHubSearchResponse>(
      `${GITHUB_API_BASE}/search/issues?q=${encodeURIComponent(issueQuery)}&per_page=100&sort=created&order=desc`
    ),
    fetchGitHubJson<GitHubRepo[]>(
      `${GITHUB_API_BASE}/users/${OSS_GITHUB_USER}/repos?per_page=100&sort=pushed`
    ),
  ]);

  const prs = indexSearchItems(prsResponse.items);
  const issues = indexSearchItems(issuesResponse.items);
  const repos = new Map<string, GitHubRepo>();

  for (const repo of Array.isArray(reposResponse) ? reposResponse : []) {
    const name = normalizeString(repo.name);
    if (name) {
      repos.set(name, repo);
    }
  }

  const { moreMergedPrs, moreRepos } = summarizeMore(prs);

  return {
    contributions: OSS_CURATED_CONTRIBUTIONS.map((item) =>
      mergeLiveContribution(item, prs, issues)
    ),
    projects: OSS_CURATED_PROJECTS.map((item) =>
      mergeLiveProject(item, repos)
    ),
    moreMergedPrs,
    moreRepos,
    source: "github",
  };
}

async function loadOssActivity(): Promise<OssActivity> {
  try {
    return await fetchGitHubActivity();
  } catch (error) {
    console.warn(
      "GitHub API unavailable — using the bundled open source snapshot.",
      error
    );
    return OSS_FALLBACK;
  }
}

function getCachedOssActivity() {
  const mode = process.env.GITHUB_TOKEN?.trim() ? "token" : "public";

  return unstable_cache(
    () => loadOssActivity(),
    ["open-source", "v1", OSS_GITHUB_USER, mode],
    {
      revalidate: OSS_REVALIDATE_SECONDS,
      tags: ["open-source"],
    }
  )();
}

/**
 * Open source contributions and maintained projects, refreshed hourly from the
 * GitHub API and cached. Falls back to the bundled snapshot if GitHub fails.
 */
export async function getOpenSourceActivity(): Promise<OssActivity> {
  try {
    return await getCachedOssActivity();
  } catch (error) {
    console.error(
      "Failed to load open source activity — using the bundled snapshot.",
      error
    );
    return OSS_FALLBACK;
  }
}
