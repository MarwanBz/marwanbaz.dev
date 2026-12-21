export type XMedia = {
  type: "photo" | "video" | "gif";
  url: string;
  width: number | null;
  height: number | null;
  alt: string;
};

export type XQuotedPost = {
  authorName: string;
  authorHandle: string;
  text: string;
  url: string;
};

export type XPost = {
  id: string;
  url: string;
  text: string;
  createdAt: string;
  media: XMedia[];
  quote: XQuotedPost | null;
};

export type XFeedSource = "x-api" | "self-hosted" | "public-feed" | "snapshot";

export type XFeed = {
  posts: XPost[];
  source: XFeedSource;
};
