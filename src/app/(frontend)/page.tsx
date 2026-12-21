import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { OpenSourceCard } from "@/components/open-source-card";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { XCard } from "@/components/x-card";
import { profileData } from "@/data";
import { formatDateLabel } from "@/lib/date";
import { getFeaturedProjects, getLatestPosts, getProjectBySlug } from "@/lib/cms/payload";
import { getOpenSourceActivity } from "@/lib/oss";
import { SITE_URL } from "@/lib/site";
import { getLatestXFeed } from "@/lib/x";

export const dynamic = "force-dynamic";

const HIGHLIGHTED_PROJECT_SLUG = "tawreed-plus";
const HOME_HIDDEN_PROJECT_SLUGS = new Set(["leapat-web-app", "deemat-mobile-app"]);

export const metadata: Metadata = {
  title: "Marwan Baz — Techie Who Loves Software",
  description:
    "I am Marwan, a web dev and techie who loves to work with computers and software. I build web apps with React and Next.js.",
  keywords: [
    "Software Engineer",
    "Next.js",
    "React",
    "Portfolio",
    "Web Development",
    "JavaScript",
    "TypeScript",
  ],
  openGraph: {
    title: "Marwan Baz — Web Dev & Techie",
    description:
      "I am Marwan, a web dev and techie who loves to work with computers and software.",
    url: SITE_URL,
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export default async function Home() {
  const [featuredProjects, latestPosts, xFeed, highlightedProject, ossActivity] =
    await Promise.all([
      getFeaturedProjects(8),
      getLatestPosts(4),
      getLatestXFeed(),
      getProjectBySlug(HIGHLIGHTED_PROJECT_SLUG),
      getOpenSourceActivity(),
    ]);

  const projects = (featuredProjects ?? [])
    .filter(
      (project) =>
        project.slug !== HIGHLIGHTED_PROJECT_SLUG &&
        !HOME_HIDDEN_PROJECT_SLUGS.has(project.slug)
    )
    .slice(0, 3);
  const posts = latestPosts ?? [];
  const xPosts = xFeed.posts;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pb-24">
      {/* Intro */}
      <section>
        <div className="flex items-center gap-5">
          <Image
            src={profileData.imageUrl}
            alt="Portrait of Marwan Baz"
            width={72}
            height={72}
            priority
            className="size-[72px] rounded-full object-cover"
          />
          <h1 className="text-3xl font-semibold tracking-tight">Marwan Baz</h1>
        </div>
        <p className="mt-6 text-base leading-relaxed text-muted-foreground">
          I am Marwan, a web dev and techie who loves to work with computers
          and software. I build web apps with React and Next.js, currently at
          Wahadat, before that Haraka. When I&apos;m not coding I&apos;m
          probably trying some OS or software just for the fun of it, and from
          time to time I do some OSS: issues, enhancements, PRs :)
        </p>
        <p className="mt-3 text-sm text-muted-foreground/70">
          {profileData.location}
        </p>
      </section>

      {/* Featured work */}
      {(highlightedProject || projects.length > 0) && (
        <RevealOnScroll className="mt-16">
          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-wide">Work</h2>
              <Link
                href="/work"
                className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                All projects
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {highlightedProject && (
              <Link
                href={`/work/${highlightedProject.slug}`}
                className="group mt-3 block overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/25"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border">
                  {highlightedProject.imageUrl ? (
                    <Image
                      src={highlightedProject.imageUrl}
                      alt=""
                      fill
                      sizes="(max-width: 672px) 100vw, 624px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  ) : null}
                  <span className="absolute left-3 top-3 rounded-full border border-border bg-card/90 px-2.5 py-0.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
                    Featured
                  </span>
                </div>
                <div className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-medium transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {highlightedProject.title}
                    </h3>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                  </div>
                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {highlightedProject.summary}
                  </p>
                  {highlightedProject.technologies.length > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground/70">
                      {highlightedProject.technologies.slice(0, 4).join(" · ")}
                    </p>
                  )}
                </div>
              </Link>
            )}

            {projects.length > 0 && (
              <ul className="mt-3">
                {projects.map((project) => (
                  <li
                    key={project.id}
                    className="border-t border-border last:border-b"
                  >
                    <Link
                      href={`/work/${project.slug}`}
                      className="group flex items-start gap-4 py-5"
                    >
                      {project.imageUrl ? (
                        <Image
                          src={project.imageUrl}
                          alt=""
                          width={64}
                          height={64}
                          className="mt-0.5 size-16 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-medium transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                            {project.title}
                          </h3>
                          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {project.summary}
                        </p>
                        {project.technologies.length > 0 && (
                          <p className="mt-2 text-xs text-muted-foreground/70">
                            {project.technologies.slice(0, 3).join(" · ")}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </RevealOnScroll>
      )}

      {/* Open Source */}
      <RevealOnScroll className="mt-16">
        <OpenSourceCard activity={ossActivity} />
      </RevealOnScroll>

      {/* Writing */}
      {posts.length > 0 && (
        <RevealOnScroll className="mt-16">
          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-wide">Writing</h2>
              <Link
                href="/blog"
                className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                All posts
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <ul className="mt-3">
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="border-t border-border last:border-b"
                >
                  <Link
                    href={post.url}
                    className="group flex items-baseline justify-between gap-4 py-4"
                  >
                    <span className="font-medium transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {post.title}
                    </span>
                    <time className="shrink-0 text-sm text-muted-foreground">
                      {formatDateLabel(post.date)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </RevealOnScroll>
      )}

      {/* On X */}
      <RevealOnScroll className="mt-16">
        <XCard posts={xPosts} />
      </RevealOnScroll>
    </main>
  );
}
