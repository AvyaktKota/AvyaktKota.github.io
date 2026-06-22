import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Route segment config: this generates a single static OG image at build time.
// force-static is required so the image is baked into the static export.
export const dynamic = "force-static";
export const alt = `${site.name}, AI Engineer building reliable LLM systems`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Open Graph / social share image. Rendered with next/og (Satori) so it matches
 * the site: near-black canvas, technical grid, mono eyebrow, and the positioning
 * line in a large display weight with an accent-cyan keyword.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#070809",
          // Faint technical grid backdrop.
          backgroundImage:
            "linear-gradient(to right, #14181d 1px, transparent 1px), linear-gradient(to bottom, #14181d 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            color: "#38e1c8",
            fontSize: 26,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
          }}
        >
          <div style={{ width: 48, height: 2, background: "#38e1c8" }} />
          AI Engineer / UC San Diego
        </div>

        {/* Name + positioning line */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              color: "#f2f4f5",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            {site.name}
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 40,
              color: "#9aa3ad",
              lineHeight: 1.3,
              maxWidth: 980,
            }}
          >
            I build reliable LLM systems, with a domain moat in&nbsp;
            <span style={{ color: "#38e1c8" }}>cancer genomics.</span>
          </div>
        </div>

        {/* Footer row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#5d666f",
            fontSize: 24,
          }}
        >
          <span>github.com/AvyaktKota</span>
          <span style={{ color: "#38e1c8" }}>{"// PK"}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
