import { renderOgImage } from "@/lib/og-image";

export function GET() {
  const image = renderOgImage();
  image.headers.set("Cache-Control", "public, max-age=0, s-maxage=86400");
  return image;
}
