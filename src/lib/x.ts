import "server-only";

import { unstable_cache } from "next/cache";

import { X_FALLBACK_POSTS } from "@/data/x-fallback";
import { X_HANDLE } from "@/lib/site";
import type { XFeed, XMedia, XPost, XQuotedPost } from "@/lib/x-types";

export type { XFeed, XFeedSource, XMedia, XPost, XQuotedPost } from "@/lib/x-types";

const X_REVALIDATE_SECONDS = 15 * 60;

const FX_PUBLIC_API_BASE = "https://api.fxtwitter.com";
// Optional self-hosted FxEmbed/FxTwitter-compatible API (e.g. a Cloudflare Worker).
const FX_SELF_HOSTED_API_BASE = process.env.FX_API_BASE_URL?.trim() || "";
const X_API_BASE = process.env.X_API_BASE_URL?.trim() || "https://api.x.com";

// Numeric ID for @marwanbz_. Stable even if the handle changes.
const X_USER_ID = process.env.X_USER_ID?.trim() || "1878789331948650496";

const X_TIMELINE_PAGE_SIZE = 20;
const X_API_MAX_RESULTS = 5;
const X_MAX_MEDIA = 4;

export const X_CARD_LIMIT = 3;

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

function toIsoDate(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function withMediumPhotoSize(rawUrl: string) {
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.set("name", "medium");
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function stripTrailingTcoLink(text: string, hasAttachment: boolean) {
  if (!hasAttachment) {
    return text;
  }

  return text.replace(/\s*https:\/\/t\.co\/[A-Za-z0-9]+\s*$/, "").trimEnd();
}

/* -------------------------------------------------------------------------- */
/* Official X API (used when X_BEARER_TOKEN is configured)                    */
/* -------------------------------------------------------------------------- */

type XApiMedia = {
  media_key?: string;
  type?: string;
  url?: string;
  preview_image_url?: string;
  width?: number;
  height?: number;
  alt_text?: string;
};

type XApiPost = {
  id?: string;
  text?: string;
  created_at?: string;
  author_id?: string;
  attachments?: { media_keys?: string[] };
  referenced_posts?: Array<{ type?: string; id?: string }>;
  note_post?: { text?: string };
};

type XApiUser = {
  id?: string;
  name?: string;
  username?: string;
};

type XApiResponse = {
  data?: XApiPost[];
  includes?: {
    media?: XApiMedia[];
    posts?: XApiPost[];
    users?: XApiUser[];
  };
  errors?: Array<{ detail?: string; message?: string; title?: string }>;
  detail?: string;
  title?: string;
};

function normalizeXApiMedia(item: XApiMedia): XMedia | null {
  const type =
    item.type === "photo"
      ? "photo"
      : item.type === "video"
        ? "video"
        : item.type === "animated_gif"
          ? "gif"
          : null;

  if (!type) {
    return null;
  }

  const rawUrl =
    type === "photo" ? item.url ?? item.preview_image_url : item.preview_image_url;

  if (!isHttpUrl(rawUrl)) {
    return null;
  }

  return {
    type,
    url: type === "photo" ? withMediumPhotoSize(rawUrl) : rawUrl,
    width: typeof item.width === "number" ? item.width : null,
    height: typeof item.height === "number" ? item.height : null,
    alt: normalizeString(item.alt_text),
  };
}

function normalizeXApiQuote(
  id: string,
  postsById: Map<string, XApiPost>,
  usersById: Map<string, XApiUser>
): XQuotedPost | null {
  const quoted = postsById.get(id);
  if (!quoted) {
    return null;
  }

  const author = quoted.author_id ? usersById.get(quoted.author_id) : undefined;
  const authorHandle = normalizeString(author?.username);
  const text = normalizeString(quoted.note_post?.text) || normalizeString(quoted.text);

  if (!text) {
    return null;
  }

  return {
    authorName: normalizeString(author?.name) || authorHandle || "Quoted post",
    authorHandle,
    text: stripTrailingTcoLink(text, Boolean(quoted.attachments?.media_keys?.length)),
    url: authorHandle
      ? `https://x.com/${authorHandle}/status/${id}`
      : `https://x.com/i/status/${id}`,
  };
}

function normalizeXApiPost(
  post: XApiPost,
  mediaByKey: Map<string, XApiMedia>,
  postsById: Map<string, XApiPost>,
  usersById: Map<string, XApiUser>
): XPost | null {
  const id = normalizeString(post.id);
  const text = normalizeString(post.note_post?.text) || normalizeString(post.text);
  const createdAt = toIsoDate(post.created_at);

  if (!id || !text || !createdAt) {
    return null;
  }

  const media = (post.attachments?.media_keys ?? [])
    .map((key) => mediaByKey.get(key))
    .filter((item): item is XApiMedia => Boolean(item))
    .map(normalizeXApiMedia)
    .filter((item): item is XMedia => Boolean(item))
    .slice(0, X_MAX_MEDIA);

  const quoteId = post.referenced_posts?.find(
    (reference) => reference.type === "quoted"
  )?.id;
  const quote = quoteId
    ? normalizeXApiQuote(quoteId, postsById, usersById)
    : null;

  return {
    id,
    url: `https://x.com/${X_HANDLE}/status/${id}`,
    text: stripTrailingTcoLink(text, media.length > 0 || Boolean(quote)),
    createdAt,
    media,
    quote,
  };
}

async function fetchFromXApi(limit: number, token: string): Promise<XPost[]> {
  const endpoint = new URL(`/2/users/${X_USER_ID}/tweets`, X_API_BASE);
  endpoint.searchParams.set(
    "max_results",
    String(Math.max(X_API_MAX_RESULTS, limit))
  );
  endpoint.searchParams.set("exclude", "retweets,replies");
  endpoint.searchParams.set(
    "post.fields",
    "created_at,text,attachments,referenced_posts,note_post"
  );
  endpoint.searchParams.set(
    "expansions",
    "attachments.media_keys,referenced_posts,author_id"
  );
  endpoint.searchParams.set(
    "media.fields",
    "url,preview_image_url,type,width,height,alt_text"
  );
  endpoint.searchParams.set("user.fields", "name,username");

  const response = await fetch(endpoint, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = "";
    try {
      const errorBody = (await response.json()) as XApiResponse;
      detail =
        normalizeString(errorBody.detail) ||
        normalizeString(errorBody.title) ||
        normalizeString(errorBody.errors?.[0]?.detail) ||
        normalizeString(errorBody.errors?.[0]?.message);
    } catch {
      // Ignore unparseable error bodies.
    }

    throw new Error(
      `X API responded with HTTP ${response.status}${detail ? `: ${detail}` : ""}`
    );
  }

  const payload = (await response.json()) as XApiResponse;
  const data = Array.isArray(payload.data) ? payload.data : [];
  const mediaByKey = new Map(
    (payload.includes?.media ?? [])
      .map((item) => [item.media_key, item] as const)
      .filter((entry): entry is readonly [string, XApiMedia] =>
        Boolean(entry[0])
      )
  );
  const postsById = new Map(
    (payload.includes?.posts ?? [])
      .map((item) => [item.id, item] as const)
      .filter((entry): entry is readonly [string, XApiPost] =>
        Boolean(entry[0])
      )
  );
  const usersById = new Map(
    (payload.includes?.users ?? [])
      .map((item) => [item.id, item] as const)
      .filter((entry): entry is readonly [string, XApiUser] =>
        Boolean(entry[0])
      )
  );

  return data
    .map((post) => normalizeXApiPost(post, mediaByKey, postsById, usersById))
    .filter((post): post is XPost => Boolean(post))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit);
}

/* -------------------------------------------------------------------------- */
/* Public FxTwitter feed (no key; best-effort)                                */
/* -------------------------------------------------------------------------- */

type FxAuthor = {
  name?: string;
  screen_name?: string;
};

type FxMedia = {
  type?: string;
  url?: string;
  thumbnail_url?: string;
  width?: number;
  height?: number;
  alt_text?: string;
};

type FxStatus = {
  id?: string;
  url?: string;
  text?: string;
  created_at?: string;
  created_timestamp?: number;
  author?: FxAuthor;
  replying_to?: unknown;
  reposted_by?: FxAuthor | null;
  media?: { all?: FxMedia[] } | null;
  quote?: {
    url?: string;
    text?: string;
    author?: FxAuthor;
  } | null;
};

type FxTimelineResponse = {
  results?: FxStatus[];
};

function toIsoDateFromFxStatus(status: FxStatus): string | null {
  const fromString = toIsoDate(status.created_at);
  if (fromString) {
    return fromString;
  }

  if (typeof status.created_timestamp === "number") {
    const parsed = new Date(status.created_timestamp * 1000);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  return null;
}

function normalizeFxMedia(status: FxStatus): XMedia[] {
  const all = Array.isArray(status.media?.all) ? status.media.all : [];

  return all
    .flatMap((item): XMedia[] => {
      const type =
        item.type === "photo" || item.type === "video" || item.type === "gif"
          ? item.type
          : null;

      if (!type) {
        return [];
      }

      // Photos use their CDN URL; videos and GIFs use their still thumbnail.
      const rawUrl = type === "photo" ? item.url : item.thumbnail_url;

      if (!isHttpUrl(rawUrl)) {
        return [];
      }

      return [
        {
          type,
          url: type === "photo" ? withMediumPhotoSize(rawUrl) : rawUrl,
          width: typeof item.width === "number" ? item.width : null,
          height: typeof item.height === "number" ? item.height : null,
          alt: normalizeString(item.alt_text),
        },
      ];
    })
    .slice(0, X_MAX_MEDIA);
}

function normalizeFxQuote(status: FxStatus): XQuotedPost | null {
  const quote = status.quote;
  if (!quote) {
    return null;
  }

  const authorHandle = normalizeString(quote.author?.screen_name);
  const text = normalizeString(quote.text);
  const url = isHttpUrl(quote.url) ? quote.url : null;

  if (!authorHandle || !text || !url) {
    return null;
  }

  return {
    authorName: normalizeString(quote.author?.name) || authorHandle,
    authorHandle,
    text,
    url,
  };
}

function normalizeFxPost(status: FxStatus): XPost | null {
  const id = normalizeString(status.id);
  const text = normalizeString(status.text);
  const createdAt = toIsoDateFromFxStatus(status);
  // Always link to the profile's own post: self-hosted FxEmbed scrubs the
  // account's handle, producing URLs like https://x.com//status/<id>.
  const url = id
    ? `https://x.com/${X_HANDLE}/status/${id}`
    : isHttpUrl(status.url)
      ? status.url
      : null;

  if (!id || !text || !createdAt || !url) {
    return null;
  }

  return {
    id,
    url,
    text,
    createdAt,
    media: normalizeFxMedia(status),
    quote: normalizeFxQuote(status),
  };
}

function hasRepostedBy(status: FxStatus) {
  const repostedBy: unknown = status.reposted_by;

  if (!repostedBy) {
    return false;
  }

  return typeof repostedBy === "string"
    ? repostedBy.trim().length > 0
    : true;
}

function isOwnOriginalFxPost(status: FxStatus) {
  const screenName = normalizeString(status.author?.screen_name).toLowerCase();
  // Self-hosted FxEmbed scrubs the authenticated account's screen_name from
  // its own posts, so an empty handle on a non-repost belongs to the owner.
  const isOwner = screenName === "" || screenName === X_HANDLE.toLowerCase();

  // Keep the card focused on original posts: no retweets or replies.
  return isOwner && !hasRepostedBy(status) && !status.replying_to;
}

async function fetchFromFxTwitter(
  apiBase: string,
  limit: number
): Promise<XPost[]> {
  const endpoint = new URL(
    `/2/profile/${encodeURIComponent(X_HANDLE)}/statuses`,
    apiBase
  );
  endpoint.searchParams.set("count", String(X_TIMELINE_PAGE_SIZE));

  const response = await fetch(endpoint, {
    headers: {
      Accept: "application/json",
      "User-Agent": "marwanbaz.dev",
    },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`FxTwitter responded with HTTP ${response.status}`);
  }

  const data = (await response.json()) as FxTimelineResponse;
  const results = Array.isArray(data.results) ? data.results : [];

  return results
    .filter(isOwnOriginalFxPost)
    .map(normalizeFxPost)
    .filter((post): post is XPost => Boolean(post))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit);
}

/* -------------------------------------------------------------------------- */
/* Cached feed loader                                                         */
/* -------------------------------------------------------------------------- */

async function loadXFeed(limit: number): Promise<XFeed> {
  const token = process.env.X_BEARER_TOKEN?.trim();

  if (token) {
    try {
      const posts = await fetchFromXApi(limit, token);
      if (posts.length > 0) {
        return { posts, source: "x-api" };
      }
      console.warn("X API returned no posts — trying the public feed.");
    } catch (error) {
      console.warn(
        "Official X API request failed — trying the public feed.",
        error
      );
    }
  }

  if (FX_SELF_HOSTED_API_BASE) {
    try {
      const posts = await fetchFromFxTwitter(FX_SELF_HOSTED_API_BASE, limit);
      if (posts.length > 0) {
        return { posts, source: "self-hosted" };
      }
      console.warn(
        "Self-hosted FxEmbed returned no posts — trying the public feed."
      );
    } catch (error) {
      console.warn(
        "Self-hosted FxEmbed request failed — trying the public feed.",
        error
      );
    }
  }

  try {
    const posts = await fetchFromFxTwitter(FX_PUBLIC_API_BASE, limit);
    if (posts.length > 0) {
      return { posts, source: "public-feed" };
    }
  } catch (error) {
    console.warn("Public X feed unavailable — using the bundled snapshot.", error);
  }

  return {
    posts: X_FALLBACK_POSTS.slice(0, limit),
    source: "snapshot",
  };
}

function getCachedXFeed(limit: number) {
  const mode = process.env.X_BEARER_TOKEN?.trim()
    ? "x-api"
    : FX_SELF_HOSTED_API_BASE
      ? `self-hosted:${FX_SELF_HOSTED_API_BASE}`
      : "public";

  return unstable_cache(
    () => loadXFeed(limit),
    ["x-feed", "v2", X_HANDLE, String(limit), mode],
    {
      revalidate: X_REVALIDATE_SECONDS,
      tags: ["x-posts"],
    }
  )();
}

/**
 * Latest original posts from @marwanbz_, cached for 15 minutes.
 *
 * Order of preference:
 * 1. Official X API when X_BEARER_TOKEN is set.
 * 2. Self-hosted FxEmbed API when FX_API_BASE_URL is set.
 * 3. Public FxTwitter feed (no key, best-effort).
 * 4. Bundled snapshot, so the card still shows real posts if upstream is down.
 */
export async function getLatestXFeed(
  limit = X_CARD_LIMIT
): Promise<XFeed> {
  try {
    return await getCachedXFeed(limit);
  } catch (error) {
    console.error("Failed to load the X feed — using the bundled snapshot.", error);
    return {
      posts: X_FALLBACK_POSTS.slice(0, limit),
      source: "snapshot",
    };
  }
}
