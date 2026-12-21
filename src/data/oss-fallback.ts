import type { OssActivity, OssContribution, OssProject } from "@/lib/oss-types";

export const OSS_GITHUB_USER = "MarwanBz";
export const OSS_GITHUB_URL = `https://github.com/${OSS_GITHUB_USER}`;

// Open source contributions to other people's projects, captured 2026-12-22.
// The GitHub API refreshes status and dates; these values are the fallback.
export const OSS_CURATED_CONTRIBUTIONS: OssContribution[] = [
  {
    repo: "backnotprop/plannotator",
    number: 2236,
    title: "fix(ui): show full file-browser names on hover",
    url: "https://github.com/backnotprop/plannotator/pull/2236",
    kind: "pr",
    status: "merged",
    date: "2026-10-28",
    stars: 17674,
  },
  {
    repo: "backnotprop/plannotator",
    number: 2195,
    title: "show full file name",
    url: "https://github.com/backnotprop/plannotator/issues/2195",
    kind: "issue",
    status: "closed",
    date: "2026-10-26",
    stars: 17674,
  },
  {
    repo: "CommandCodeAI/command-code",
    number: 575,
    title: "current working directory",
    url: "https://github.com/CommandCodeAI/command-code/issues/575",
    kind: "issue",
    status: "closed",
    date: "2026-07-23",
    stars: 4327,
  },
  {
    repo: "andrewbranch/ts5to6",
    number: 8,
    title: "does the CLI commmands work on monorepo?",
    url: "https://github.com/andrewbranch/ts5to6/issues/8",
    kind: "issue",
    status: "open",
    date: "2026-07-15",
    stars: 140,
  },
  {
    repo: "LuanRoger/electron-shadcn",
    number: 507,
    title: "the github link poiint to broken link",
    url: "https://github.com/LuanRoger/electron-shadcn/issues/507",
    kind: "issue",
    status: "closed",
    date: "2026-07-06",
    stars: 802,
  },
  {
    repo: "Nutlope/loras-dev",
    number: 4,
    title: "Prompt input",
    url: "https://github.com/Nutlope/loras-dev/issues/4",
    kind: "issue",
    status: "open",
    date: "2025-01-29",
    stars: 386,
  },
  {
    repo: "pqoqubbw/icons",
    number: 87,
    title: "SVG icons without anmation",
    url: "https://github.com/pqoqubbw/icons/issues/87",
    kind: "issue",
    status: "closed",
    date: "2024-12-30",
    stars: 8391,
  },
  {
    repo: "expo/expo",
    number: 30250,
    title: "[docs] fix broken link of query api",
    url: "https://github.com/expo/expo/pull/30250",
    kind: "pr",
    status: "merged",
    date: "2024-07-06",
    stars: 54204,
  },
];

export const OSS_CURATED_PROJECTS: OssProject[] = [
  {
    name: "ilham-mcp",
    url: "https://github.com/MarwanBz/ilham-mcp",
    description:
      "Unofficial MCP server for Ilham (ilham.io) — search Arabic-first web design references, typography and screenshots from your coding agent.",
    language: "TypeScript",
    pushedAt: "2026-12-21",
  },
  {
    name: "marwanbaz.dev",
    url: "https://github.com/MarwanBz/marwanbaz.dev",
    description: "This is my personal website & portfolio.",
    language: "TypeScript",
    pushedAt: "2026-12-21",
  },
  {
    name: "weshah-cms-demo",
    url: "https://github.com/MarwanBz/weshah-cms-demo",
    description: "وشاح — Payload CMS demo for Saudi real estate developer.",
    language: "CSS",
    pushedAt: "2026-05-20",
  },
];

export const OSS_FALLBACK: OssActivity = {
  contributions: OSS_CURATED_CONTRIBUTIONS,
  projects: OSS_CURATED_PROJECTS,
  moreMergedPrs: 31,
  moreRepos: 10,
  source: "snapshot",
};
