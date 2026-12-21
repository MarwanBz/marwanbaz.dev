export type OssContributionKind = "pr" | "issue";
export type OssContributionStatus = "merged" | "open" | "closed";

export type OssContribution = {
  repo: string;
  number: number;
  title: string;
  url: string;
  kind: OssContributionKind;
  status: OssContributionStatus;
  date: string;
  stars: number;
};

export type OssProject = {
  name: string;
  url: string;
  description: string;
  language: string | null;
  pushedAt: string | null;
};

export type OssActivity = {
  contributions: OssContribution[];
  projects: OssProject[];
  moreMergedPrs: number;
  moreRepos: number;
  source: "github" | "snapshot";
};
