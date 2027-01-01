import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
import { shareImage } from "@/lib/seo";

/**
 * Share image for every page (Facebook, LinkedIn, X, Slack, iMessage…).
 * Generated at build time, so it stays in step with the brand colours.
 * A page can override it with its own opengraph-image file.
 */
export const alt = shareImage.alt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once when the module loads, so the image is still generated at build time.
const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/brand/dekavion-logo.png"))).toString("base64")}`;

const paper = "#f7f3ec";
const ink = "#2a2c31";
const inkSoft = "#5b5e66";
const accent = "#0043cb";
const accentInk = "#0043cb";

export default function OpenGraphImage() {

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: paper,
          color: ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only */}
          <img src={logo} width={107} height={64} alt="" />
          <div style={{ fontSize: 40, letterSpacing: -1 }}>{site.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 112, lineHeight: 1, letterSpacing: -5 }}>Websites that</div>
          <div style={{ display: "flex", fontSize: 112, lineHeight: 1.05, letterSpacing: -5 }}>
            take&nbsp;<span style={{ color: accentInk }}>off.</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 30, color: inkSoft }}>Personal · Business · Custom websites</div>
          <div style={{ display: "flex", padding: "14px 28px", borderRadius: 999, background: accent, color: paper, fontSize: 26 }}>
            {new URL(site.url).host}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
