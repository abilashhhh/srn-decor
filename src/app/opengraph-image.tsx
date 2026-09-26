import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — Event Management & Decorations in Palakkad, Kerala`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ivory = "#f7f2e9";
const ink = "#1b1815";
const gold = "#a67c36";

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
          padding: 72,
          background: ivory,
          color: ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 999,
              border: `2px solid ${gold}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: gold,
              fontSize: 26,
              letterSpacing: 2,
            }}
          >
            SRN
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 20, letterSpacing: 8, color: gold, textTransform: "uppercase" }}>Palakkad · Kerala</div>
            <div style={{ fontSize: 20, color: "#6b6257", marginTop: 6 }}>{`Since ${siteConfig.foundedYear}`}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, lineHeight: 1, letterSpacing: -2 }}>{siteConfig.name}</div>
          <div style={{ fontSize: 40, color: gold, marginTop: 20, fontStyle: "italic" }}>Crafting unforgettable celebrations</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ display: "flex", height: 1, background: gold }} />
            <div style={{ display: "flex", height: 3, background: gold, marginTop: 2 }} />
            <div style={{ display: "flex", height: 1, background: gold, marginTop: 2 }} />
          </div>
          <div style={{ fontSize: 24, color: "#6b6257" }}>
            Weddings · Receptions · Birthdays · Corporate Events · Traditional Kerala Décor
          </div>
        </div>
      </div>
    ),
    size,
  );
}
