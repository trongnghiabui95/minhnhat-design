import { ImageResponse } from "next/og";
import { OG_SIZE, ogFonts, OgLogoMark } from "@/lib/og";

export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "MINHAT Design – Thiết Kế & Thi Công";

/** Ảnh chia sẻ mặc định của website. */
export default async function OgImage() {
  const fonts = await ogFonts();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#2A2420", fontFamily: "Montserrat", gap: 30 }}>
        <OgLogoMark size={150} />
        <span style={{ color: "#F6F4F0", fontSize: 46, fontWeight: 300, letterSpacing: 18 }}>MINHAT DESIGN</span>
        <span style={{ color: "#B8B2AC", fontSize: 24, fontWeight: 500, letterSpacing: 8, textTransform: "uppercase" }}>Thiết Kế & Thi Công</span>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
