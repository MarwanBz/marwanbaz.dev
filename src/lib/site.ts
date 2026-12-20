export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://marwanbaz.dev";

export const X_HANDLE = "marwanbz_";
export const X_PROFILE_URL = `https://x.com/${X_HANDLE}`;
export const X_TAGLINE = "I yab and talk about tech, AI, and software stuff.";

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}
