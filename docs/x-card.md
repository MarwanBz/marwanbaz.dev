# X card on the home page

The "On X" card shows the latest 3 original posts from [@marwanbz_](https://x.com/marwanbz_) (no replies or retweets). It lives in `src/components/x-card.tsx`; data comes from `src/lib/x.ts`.

## How it loads posts

The feed is fetched on the server and cached for 15 minutes. It tries three sources in order:

| Order | Source | Needs a secret? | Notes |
| --- | --- | --- | --- |
| 1 | Official X API v2 (`GET /2/users/:id/tweets`) | `X_BEARER_TOKEN` | Reliable. Pay-per-use credits required. |
| 2 | Self-hosted FxEmbed instance | `FX_API_BASE_URL` (+ X account cookies on the worker) | Free on Cloudflare Workers. See below. |
| 3 | Public FxTwitter feed | No | Free, but best-effort and can rate-limit or go down. |
| 4 | Bundled snapshot (`src/data/x-fallback.ts`) | No | Last known posts, captured 2026-12-20. |

The card never crashes the home page: if a source fails, the next one is tried.

## Self-hosted FxEmbed (free workaround)

[FxEmbed](https://github.com/FxEmbed/FxEmbed) (MIT, the project behind FxTwitter) can be deployed as your own Cloudflare Worker (free plan: 100k requests/day). The site talks to it when `FX_API_BASE_URL` is set, e.g. `https://fxembed-marwan.<your-subdomain>.workers.dev`.

Steps used for our instance:

1. Clone FxEmbed, copy `wrangler.example.toml` → `wrangler.toml` (set `name` and `account_id`), `.env.example` → `.env`, `branding.example.json` → `branding.json`.
2. Add your worker hostname to `API_HOST_LIST` in `.env` so the worker serves the API realm on the workers.dev hostname (by default only `api.fxtwitter.com` does).
3. `npm install && npm run build-atmosphere && npm run build-local`, then `wrangler deploy --no-bundle` (requires `wrangler login`).
4. Set `FX_API_BASE_URL` to the worker URL locally and in Vercel.

**Important:** X requires a logged-in account to return profile timelines to FxEmbed. Without credentials the worker still serves profiles and single posts (`/2/profile/<handle>`, `/2/status/<id>`), but `/2/profile/<handle>/statuses` returns `200` with an empty `results` array, so the site falls through to the public feed. To make timelines work on your own worker, add a (preferably burner) X account's cookies to FxEmbed's `credentials.json` (`authToken` = `auth_token` cookie, `csrfToken` = `ct0` cookie), encrypt with `npm run credentials:encrypt`, and set the `CREDENTIAL_KEY` secret with `wrangler secret put CREDENTIAL_KEY`. Use of account cookies for automation is at your own risk.

## Connecting the official X API (recommended for production)

1. Create an app in the [X Developer Console](https://console.x.com/) under the `@marwanbz_` account and add API credits.
2. Copy the app's **Bearer Token** (app-only) into `X_BEARER_TOKEN`.
   - Public reads cost $0.005 per post returned.
   - For **Owned Reads** ($0.001 per post), use an OAuth 2.0 user access token for `@marwanbz_` instead. The request shape is identical.
3. Add the same variable in Vercel (Production and Preview):
   ```bash
   vercel env add X_BEARER_TOKEN
   ```
4. Redeploy. The card switches over automatically; no code changes needed.

`X_USER_ID` is optional and defaults to `1878789331948650496` (`@marwanbz_`). Only override it if the account changes.

### Rough cost

X deduplicates the same post read within a UTC day, so repeated cache refreshes do not bill the same post twice that day. The API request returns up to 5 posts per refresh:

- App-only reads: about `5 × $0.005 × 30 ≈ $0.75/month` worst case.
- Owned Reads: about `5 × $0.001 × 30 ≈ $0.15/month` worst case.

New posts published that day add their own read cost; quiet days are cheaper. Check current rates in the X Developer Console before relying on these numbers.

## Tuning

- Number of posts: `X_CARD_LIMIT` in `src/lib/x.ts` (currently `3`; the X API's `max_results` minimum is 5, which is handled automatically).
- Cache window: `X_REVALIDATE_SECONDS` in `src/lib/x.ts` (currently `15 * 60`).
- Replies/retweets: excluded via `exclude=retweets,replies` (official API) and filtering (public feed).
- Cache tag: `x-posts` (available if you later add an on-demand revalidation route).
- Testing hook: `X_API_BASE_URL` overrides the official API base URL (defaults to `https://api.x.com`), which is handy for pointing local tests at a mock server.
