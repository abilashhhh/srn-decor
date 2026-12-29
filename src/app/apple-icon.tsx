import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#173c32",
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 999,
            border: "3px solid #d4b77e",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#d4b77e",
          }}
        >
          <div style={{ width: 14, height: 22, borderRadius: 999, background: "#d4b77e" }} />
          <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: 2, marginTop: 8 }}>SRN</div>
        </div>
      </div>
    ),
    size,
  );
}
