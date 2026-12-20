import type { XPost } from "@/lib/x-types";

/**
 * Last known original posts from @marwanbz_, captured on 2026-12-20.
 *
 * Used only when both the official X API (no token configured or request
 * failed) and the public FxTwitter feed are unavailable. Fresh data replaces
 * this as soon as either upstream responds.
 */
export const X_FALLBACK_POSTS: XPost[] = [
  {
    id: "2134446123196788980",
    url: "https://x.com/marwanbz_/status/2134446123196788980",
    text: "I hate this,\ni think i will write a lint rule to just ban this from our codebase, it sucks.\n\njust wirte any bro!!",
    createdAt: "2026-12-20T00:29:46.000Z",
    media: [
      {
        type: "photo",
        url: "https://pbs.twimg.com/media/HZ8TB92XsAAG4jt.png?name=medium",
        width: 504,
        height: 58,
        alt: "",
      },
    ],
    quote: null,
  },
  {
    id: "2134259454786908578",
    url: "https://x.com/marwanbz_/status/2134259454786908578",
    text: "No one like tibo",
    createdAt: "2026-12-19T12:08:01.000Z",
    media: [],
    quote: {
      authorName: "Tibo",
      authorHandle: "thsottiaux",
      text: "OK fine. Reset landing tomorrow by 4pm PST. Merry GPT-6.3 Astra.",
      url: "https://x.com/thsottiaux/status/2134162240869916889",
    },
  },
  {
    id: "2134147615168098753",
    url: "https://x.com/marwanbz_/status/2134147615168098753",
    text: "Grok bot, gpt dot, claude duat, \nWhat else?",
    createdAt: "2026-12-19T04:43:36.000Z",
    media: [],
    quote: null,
  },
];
