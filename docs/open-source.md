# Open Source section on the home page

The "Open Source" section sits between Work and Writing on the home page. It shows contributions to other people's projects plus the public projects Marwan maintains.

It lives in `src/components/open-source-card.tsx`; data comes from `src/lib/oss.ts`.

## What it shows

1. **Contributions** — a curated list of merged PRs and issues filed in other repositories (repo, title, status, month, repo stars). Each row carries a GitHub Octicon for its type and state in GitHub's colours: merge icon for merged PRs, pull-request icon for open/closed PRs, and issue icons for issues.
2. **More merged PRs** — a one-line count of the remaining merged PRs found on the GitHub account outside own repos (`+31 more merged PRs across 10 other repositories`).
3. **Projects I maintain** — public projects from the account (`ilham-mcp`), with language and last push month.

## How it loads

The section is fetched on the server and cached for 1 hour (`unstable_cache`, tag `open-source`). It uses GitHub's public REST API:

- `GET /search/issues?q=author:MarwanBz+type:pr+-user:MarwanBz` — PRs to other repos (status, merge date, title)
- `GET /search/issues?q=author:MarwanBz+type:issue+-user:MarwanBz` — issues filed
- `GET /users/MarwanBz/repos?sort=pushed` — own repos (description, language, last push)

The curated entries in `src/data/oss-fallback.ts` define *which* contributions appear. The live API refreshes their status, title, URL, and date, and the maintained projects' metadata. If GitHub fails, the bundled snapshot (captured 2026-12-22) is shown instead; the home page never breaks.

## Optional token

`GITHUB_TOKEN` is optional. Without it GitHub's public limits apply (60 core requests/hour and 10 search requests/minute per IP). With a token — a classic token with no scopes or a fine-grained read-only token — limits are 5,000/hour and 30 searches/minute. Add it locally and in Vercel to raise the limits; no code changes are needed.

## Adding or changing a contribution

Edit `OSS_CURATED_CONTRIBUTIONS` in `src/data/oss-fallback.ts` with the repo (`owner/name`), number, title, URL, kind (`pr` or `issue`), snapshot status/date, and repo stars. The live fetch keeps it in sync afterwards. Maintained projects are in `OSS_CURATED_PROJECTS`.

## Tuning

- Cache window: `OSS_REVALIDATE_SECONDS` in `src/lib/oss.ts` (currently `60 * 60`).
- Cache tag: `open-source`.
