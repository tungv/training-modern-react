import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — mail that feels instant`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Generated once at build time and reused for every share preview. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#4338ca",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 48, opacity: 0.85 }}>{SITE_NAME}</div>
        <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.1 }}>
          Mail that feels instant.
        </div>
      </div>
    ),
    size,
  );
}
