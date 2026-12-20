import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { FaXTwitter } from "react-icons/fa6";

import { profileData } from "@/data";
import { formatDateLabel } from "@/lib/date";
import { X_HANDLE, X_PROFILE_URL, X_TAGLINE } from "@/lib/site";
import type { XMedia, XPost, XQuotedPost } from "@/lib/x-types";

const externalLinkProps = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

const TWEET_TOKEN_PATTERN =
  /(?<![\w@])(?:https?:\/\/[^\s]+|@[A-Za-z0-9_]{1,15}|#[A-Za-z0-9_]+)/g;

function renderTweetText(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(TWEET_TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      nodes.push(text.slice(cursor, index));
    }

    const rawToken = match[0];
    const token = rawToken.replace(/[.,;:!?]+$/, "");
    const trailing = rawToken.slice(token.length);

    if (token.startsWith("http")) {
      nodes.push(
        <a
          key={`${index}-${token}`}
          href={token}
          {...externalLinkProps}
          className="text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
        >
          {token.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      );
    } else if (token.startsWith("@")) {
      nodes.push(
        <a
          key={`${index}-${token}`}
          href={`https://x.com/${token.slice(1)}`}
          {...externalLinkProps}
          className="text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
        >
          {token}
        </a>
      );
    } else {
      nodes.push(
        <a
          key={`${index}-${token}`}
          href={`https://x.com/hashtag/${token.slice(1)}`}
          {...externalLinkProps}
          className="text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
        >
          {token}
        </a>
      );
    }

    if (trailing) {
      nodes.push(trailing);
    }

    cursor = index + rawToken.length;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

function XMediaGrid({ media }: { media: XMedia[] }) {
  if (media.length === 0) {
    return null;
  }

  if (media.length === 1) {
    const [item] = media;
    return (
      <div className="mt-3 overflow-hidden rounded-lg border border-border bg-muted">
        <Image
          src={item.url}
          alt={item.alt || "Image attached to an X post"}
          width={item.width ?? 1200}
          height={item.height ?? 675}
          sizes="(max-width: 672px) 100vw, 624px"
          unoptimized
          className="max-h-[420px] w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="mt-3 grid grid-cols-2 gap-1.5 overflow-hidden rounded-lg">
      {media.map((item, index) => (
        <div
          key={`${item.url}-${index}`}
          className="relative aspect-square overflow-hidden border border-border bg-muted"
        >
          <Image
            src={item.url}
            alt={item.alt || "Image attached to an X post"}
            fill
            sizes="(max-width: 672px) 50vw, 312px"
            unoptimized
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

function XQuoteCard({ quote }: { quote: XQuotedPost }) {
  return (
    <a
      href={quote.url}
      {...externalLinkProps}
      className="mt-3 block rounded-lg border border-border bg-muted/40 px-3.5 py-3 transition-colors hover:bg-muted/70"
    >
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="truncate">
          <span className="font-medium text-foreground">
            {quote.authorName}
          </span>
          {quote.authorHandle ? (
            <span className="text-muted-foreground"> @{quote.authorHandle}</span>
          ) : null}
        </span>
        <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
      </div>
      <p className="mt-1.5 line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
        {quote.text}
      </p>
    </a>
  );
}

function XPostItem({ post }: { post: XPost }) {
  return (
    <li className="px-5 py-4">
      <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-foreground/90">
        {renderTweetText(post.text)}
      </p>
      <XMediaGrid media={post.media} />
      {post.quote ? <XQuoteCard quote={post.quote} /> : null}
      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <time dateTime={post.createdAt}>
          {formatDateLabel(post.createdAt, "MMM d, yyyy")}
        </time>
        <a
          href={post.url}
          {...externalLinkProps}
          className="group/post inline-flex items-center gap-1 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
        >
          View on X
          <ArrowUpRight
            className="size-3.5 transition-transform group-hover/post:-translate-y-0.5 group-hover/post:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </li>
  );
}

export function XCard({ posts }: { posts: XPost[] | null }) {
  const hasPosts = Boolean(posts && posts.length > 0);

  return (
    <section aria-labelledby="on-x-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="on-x-heading" className="text-sm font-semibold tracking-wide">
          On X
        </h2>
        <a
          href={X_PROFILE_URL}
          {...externalLinkProps}
          className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-blue-600 dark:hover:text-blue-400"
        >
          @{X_HANDLE}
          <ArrowUpRight
            className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {X_TAGLINE}
      </p>

      <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <div className="relative shrink-0">
            <Image
              src={profileData.imageUrl}
              alt=""
              width={40}
              height={40}
              className="size-10 rounded-full object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full border-2 border-card bg-foreground text-background">
              <FaXTwitter className="size-2.5" aria-hidden="true" />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight">
              Marwan Baz
            </p>
            <p className="mt-0.5 text-sm leading-snug text-muted-foreground">
              @{X_HANDLE}
            </p>
          </div>
          <a
            href={X_PROFILE_URL}
            {...externalLinkProps}
            className="shrink-0 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-foreground/20 hover:bg-accent hover:text-accent-foreground"
          >
            Follow
          </a>
        </div>

        {hasPosts && posts ? (
          <ul className="divide-y divide-border">
            {posts.map((post) => (
              <XPostItem key={post.id} post={post} />
            ))}
          </ul>
        ) : (
          <div className="px-5 py-6 text-sm leading-relaxed text-muted-foreground">
            Couldn&apos;t load the latest posts right now.{" "}
            <a
              href={X_PROFILE_URL}
              {...externalLinkProps}
              className="text-foreground underline underline-offset-4 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              See them on X
            </a>
            .
          </div>
        )}
      </div>
    </section>
  );
}
