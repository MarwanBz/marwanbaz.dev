import { ImageResponse } from "next/og";

import { OG_IMAGE_SIZE } from "@/lib/og";

export function renderOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#000",
          backgroundImage: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          fontSize: 60,
          fontWeight: 700,
          color: "white",
        }}
      >
        <div style={{ marginBottom: "20px" }}>Marwan Baz</div>
        <div style={{ fontSize: "32px", fontWeight: 400, opacity: 0.9 }}>
          Web dev &amp; techie
        </div>
        <div style={{ marginTop: "40px", fontSize: "24px", opacity: 0.8 }}>
          React • Next.js • TypeScript
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE }
  );
}
