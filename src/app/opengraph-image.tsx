import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — Event Management & Decorations in Palakkad, Kerala`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const page = "#173c32";
const text = "#f5f1e8";
const accent = "#d4b77e";

export default async function OpenGraphImage() {
  const file = await readFile(join(process.cwd(), "public/brand/srn-logo.png"), "base64");
  const logo = `data:image/png;base64,${file}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: page,
          color: text,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <img src={logo} alt="" width={150} height={150} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 20, letterSpacing: 8, color: accent, textTransform: "uppercase" }}>Chittilamchery · Palakkad</div>
            <div style={{ fontSize: 20, color: "#c3ccc0", marginTop: 6 }}>{siteConfig.tagline}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, lineHeight: 1, letterSpacing: -2 }}>{siteConfig.name}</div>
          <div style={{ fontSize: 40, color: accent, marginTop: 20, fontStyle: "italic" }}>Creating beautiful moments</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ display: "flex", height: 1, background: accent }} />
            <div style={{ display: "flex", height: 3, background: accent, marginTop: 2 }} />
            <div style={{ display: "flex", height: 1, background: accent, marginTop: 2 }} />
          </div>
          <div style={{ fontSize: 24, color: "#c3ccc0" }}>
            {`${siteConfig.work.en.join(" · ")} · ${siteConfig.phone}`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
