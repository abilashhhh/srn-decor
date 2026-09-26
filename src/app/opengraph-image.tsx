import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — Event Management & Decorations in Palakkad, Kerala`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          background:
            "radial-gradient(circle at 15% 20%, rgba(220,178,92,0.35), transparent 45%), radial-gradient(circle at 90% 90%, rgba(192,40,63,0.25), transparent 40%), #0b0908",
          color: "#f6efe1",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 999,
              border: "3px solid #dcb25c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ecca7a",
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: 2,
            }}
          >
            SRN
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 22, letterSpacing: 8, color: "#dcb25c", textTransform: "uppercase" }}>
              Palakkad · Kerala
            </div>
            <div style={{ fontSize: 22, color: "#9a9083", marginTop: 6 }}>{`Since ${siteConfig.foundedYear}`}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>{siteConfig.name}</div>
          <div style={{ fontSize: 40, color: "#ecca7a", marginTop: 18 }}>Crafting unforgettable celebrations</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", height: 10, background: "linear-gradient(90deg, #9c7426, #f6e2a8, #c39538)" }} />
          <div style={{ fontSize: 26, color: "#d8cdb8" }}>
            Weddings · Receptions · Birthdays · Corporate Events · Traditional Kerala Décor
          </div>
        </div>
      </div>
    ),
    size,
  );
}
