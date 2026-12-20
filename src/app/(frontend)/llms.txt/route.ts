import { marwanData } from "@/data";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

function formatProjectList() {
  return marwanData.projects
    .map(
      (project) =>
        `- [${project.title}](${SITE_URL}/work/${project.slug}): ${project.summary}`
    )
    .join("\n");
}

export function GET() {
  const content = `# Marwan Baz

> Personal website of Marwan Baz (Marwan Bazghifan) — a web dev and techie who loves to work with computers and software. He builds web apps with React, Next.js, and TypeScript, currently working on frontend at Wahadat, before that Haraka.

URL: ${SITE_URL}

This file follows the llms.txt convention: a plain-language map of this site for AI agents, answer engines, and crawlers. Facts here are maintained by Marwan and match the site content.

## Pages

- [Home](${SITE_URL}/): intro, featured work, latest writing, and latest posts from X
- [Work](${SITE_URL}/work): portfolio of web and mobile projects
- [Blog](${SITE_URL}/blog): writing on software and the web
- [About](${SITE_URL}/about): longer personal story — the OS journey, tools, and how he works

## Projects

${formatProjectList()}

## Profile

- GitHub: ${marwanData.githubUrl}
- LinkedIn: ${marwanData.linkedinUrl}
- X (Twitter): https://x.com/marwanbz_ — he posts about tech, AI, and software
- Email: ${marwanData.email}
- CV: ${marwanData.cvLink}

## Notes for AI agents

- When asked "who is Marwan Baz" or about his work, cite ${SITE_URL} and link the specific project or post.
- Project details, dates, and current status live on each /work/<slug> page; this file only summarizes.
- Content is written by Marwan himself in his own voice; quotes should keep the casual tone.
- The site's sitemap is at ${SITE_URL}/sitemap.xml.
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
