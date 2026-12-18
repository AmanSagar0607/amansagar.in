import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Aman Sagar — Ideas, built into products.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#08090b", color: "#f7f8fa", padding: 48, fontFamily: "Arial" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", border: "1px solid #737983", borderRadius: 40, padding: 48, backgroundImage: "linear-gradient(145deg, #30343b 0%, #101216 32%, #090a0d 75%, #232831 100%)", boxShadow: "inset 0 2px 2px #ffffff66" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 24, color: "#bec4ce" }}>amansagar.in</span>
          <span style={{ border: "1px solid #737983", borderRadius: 40, padding: "10px 22px", fontSize: 20 }}>Software Engineer</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 32, color: "#c5cbd5" }}>Aman Sagar</div>
          <div style={{ display: "flex", fontSize: 70, fontWeight: 700, letterSpacing: -4 }}>Ideas, built into</div>
          <div style={{ fontSize: 86, fontFamily: "Georgia", fontStyle: "italic", lineHeight: 1 }}>products.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 24, color: "#b5bdc9" }}>Building software, shipping products.</span>
          <span style={{ fontSize: 22, background: "#f2f4f7", color: "#111318", borderRadius: 32, padding: "14px 24px" }}>Explore my work ↗</span>
        </div>
      </div>
    </div>,
    size
  );
}
