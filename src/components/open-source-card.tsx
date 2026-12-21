import { ArrowUpRight, Star } from "lucide-react";
import {
  GoGitMerge,
  GoGitPullRequest,
  GoGitPullRequestClosed,
  GoIssueClosed,
  GoIssueOpened,
} from "react-icons/go";

import { OSS_GITHUB_URL } from "@/data/oss-fallback";
import { formatDateLabel } from "@/lib/date";
import type {
  OssActivity,
  OssContribution,
  OssContributionKind,
  OssContributionStatus,
} from "@/lib/oss-types";

const externalLinkProps = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

const hoverAccent =
  "transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400";

const arrowClass =
  "size-4 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400";

function formatStarCount(stars: number) {
  if (stars >= 1000) {
    const value = stars / 1000;
    return `${value >= 100 ? Math.round(value) : value.toFixed(1).replace(/\.0$/, "")}k`;
  }

  return String(stars);
}

function statusLabel(contribution: OssContribution) {
  if (contribution.kind === "pr") {
    if (contribution.status === "merged") {
      return "Merged PR";
    }

    return contribution.status === "open" ? "Open PR" : "Closed PR";
  }

  return contribution.status === "open" ? "Open issue" : "Issue";
}

const mergedIconClass = "text-[#8250df] dark:text-[#a371f7]";
const openIconClass = "text-[#1a7f37] dark:text-[#3fb950]";
const closedIconClass = "text-[#cf222e] dark:text-[#f85149]";

function ContributionTypeIcon({
  kind,
  status,
}: {
  kind: OssContributionKind;
  status: OssContributionStatus;
}) {
  const className = "size-3.5 shrink-0";

  if (kind === "pr") {
    if (status === "merged") {
      return <GoGitMerge className={`${className} ${mergedIconClass}`} aria-hidden="true" />;
    }

    if (status === "open") {
      return <GoGitPullRequest className={`${className} ${openIconClass}`} aria-hidden="true" />;
    }

    return <GoGitPullRequestClosed className={`${className} ${closedIconClass}`} aria-hidden="true" />;
  }

  if (status === "open") {
    return <GoIssueOpened className={`${className} ${openIconClass}`} aria-hidden="true" />;
  }

  return <GoIssueClosed className={`${className} ${mergedIconClass}`} aria-hidden="true" />;
}

export function OpenSourceCard({ activity }: { activity: OssActivity }) {
  const { contributions, projects, moreMergedPrs, moreRepos } = activity;

  return (
    <section aria-labelledby="open-source-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="open-source-heading"
          className="text-sm font-semibold tracking-wide"
        >
          Open Source
        </h2>
        <a
          href={OSS_GITHUB_URL}
          {...externalLinkProps}
          className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-blue-600 dark:hover:text-blue-400"
        >
          GitHub
          <ArrowUpRight
            className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
        {contributions.length > 0 && (
          <ul className="divide-y divide-border">
            {contributions.map((item) => (
              <li key={`${item.repo}#${item.number}`}>
                <a
                  href={item.url}
                  {...externalLinkProps}
                  className="group block px-5 py-3.5"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="flex min-w-0 items-center gap-2 font-mono text-muted-foreground">
                      <span className="truncate">{item.repo}</span>
                      {item.stars > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-muted-foreground/70">
                          <Star className="size-3" aria-hidden="true" />
                          {formatStarCount(item.stars)}
                        </span>
                      )}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground/80">
                      <ContributionTypeIcon kind={item.kind} status={item.status} />
                      {statusLabel(item)} ·{" "}
                      {formatDateLabel(item.date, "MMM yyyy")}
                    </span>
                  </div>
                  <div className="mt-1 flex items-start justify-between gap-3">
                    <p
                      className={`text-[15px] font-medium leading-snug ${hoverAccent}`}
                    >
                      {item.title}
                    </p>
                    <ArrowUpRight
                      className={`mt-0.5 ${arrowClass}`}
                      aria-hidden="true"
                    />
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}

        {moreMergedPrs > 0 && (
          <p className="border-t border-border px-5 py-2.5 text-xs text-muted-foreground/80">
            +{moreMergedPrs} more merged PRs across {moreRepos} other
            repositories
          </p>
        )}

        {projects.length > 0 && (
          <>
            <h3 className="border-t border-border bg-muted/40 px-5 py-2.5 text-xs font-medium text-muted-foreground">
              Projects I maintain
            </h3>
            <ul className="divide-y divide-border">
              {projects.map((project) => {
                const meta = [
                  project.language,
                  project.pushedAt
                    ? `updated ${formatDateLabel(project.pushedAt, "MMM yyyy")}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <li key={project.name}>
                    <a
                      href={project.url}
                      {...externalLinkProps}
                      className="group block px-5 py-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h4
                          className={`font-mono text-sm font-medium ${hoverAccent}`}
                        >
                          {project.name}
                        </h4>
                        {meta ? (
                          <span className="shrink-0 text-xs text-muted-foreground/80">
                            {meta}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1 flex items-start justify-between gap-3">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {project.description}
                        </p>
                        <ArrowUpRight
                          className={`mt-0.5 ${arrowClass}`}
                          aria-hidden="true"
                        />
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
