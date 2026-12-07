import { ImageResponse } from "next/og";
import { getProjectDetail } from "@/lib/data/project-detail";
import { coverDataUri, OG_SIZE, ogFonts, OgLogoMark } from "@/lib/og";

export const runtime = "nodejs";
export const revalidate = 3600;
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Dự án MINHAT Design";

/** Ảnh chia sẻ Facebook / Zalo: ảnh bìa + tên dự án + logo. */
export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getProjectDetail(slug);
  const [fonts, bg] = await Promise.all([ogFonts(), coverDataUri(d?.cover?.storage_path)]);
  const title = d?.project.title ?? "MINHAT Design";
  const meta = [d?.project.location, d?.project.area_m2 ? `${Number(d.project.area_m2)} m²` : null].filter(Boolean).join(" · ");
  const style = d?.categories.find((c) => c.type === "style")?.name;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#2B2520", fontFamily: "Montserrat" }}>
        {bg && (
          <img src={bg} alt="" width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: "absolute", top: 0, left: 0, width: OG_SIZE.width, height: OG_SIZE.height, objectFit: "cover" }} />
        )}
        <div style={{ position: "absolute", top: 0, left: 0, width: OG_SIZE.width, height: OG_SIZE.height, display: "flex", backgroundImage: "linear-gradient(0deg, rgba(43,37,32,0.94) 0%, rgba(43,37,32,0.55) 50%, rgba(43,37,32,0.2) 100%)" }} />
        <div style={{ position: "absolute", top: 48, left: 64, display: "flex", alignItems: "center", gap: 18 }}>
          <OgLogoMark size={44} />
          <span style={{ color: "#F6F4F0", fontSize: 22, fontWeight: 500, letterSpacing: 7 }}>MINHAT DESIGN</span>
        </div>
        <div style={{ position: "absolute", left: 64, right: 64, bottom: 56, display: "flex", flexDirection: "column", gap: 14 }}>
          {style && <span style={{ color: "#C8C7C3", fontSize: 20, fontWeight: 500, letterSpacing: 5, textTransform: "uppercase" }}>{style}</span>}
          <span style={{ color: "#F6F4F0", fontSize: title.length > 40 ? 52 : 62, fontWeight: 300, lineHeight: 1.12 }}>{title}</span>
          {meta && <span style={{ color: "#C8C7C3", fontSize: 24, fontWeight: 300 }}>{meta}</span>}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
