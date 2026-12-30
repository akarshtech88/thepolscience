import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getCachedHomePage } from "@/lib/server/publicCache";

export const revalidate = 3600;
export const alt = "THE POLSCIENCE — From the Desk of Shashank Tyagi";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const homeData = await getCachedHomePage().catch(() => null);
  const heading =
    homeData?.hero?.heading || "Political Science, from First Principles.";
  const description =
    homeData?.hero?.description ||
    "Curated PSIR Optional notes, GS Paper 2 Polity, AI Answer Evaluation, and UGC NET/JRF mentorship from the desk of Shashank Tyagi.";
  const studentsLabel = Number(
    homeData?.hero?.studentsCount ?? 104431,
  ).toLocaleString("en-IN");
  const yearsLabel = homeData?.hero?.yearsCount ?? 11;

  let avatarSrc: string | null = null;
  try {
    const avatarBuf = await readFile(
      path.join(process.cwd(), "public", "images", "shashank-avatar.png"),
    );
    avatarSrc = `data:image/png;base64,${avatarBuf.toString("base64")}`;
  } catch {
    avatarSrc = null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 55%, #E2E8F0 100%)",
          color: "#0F172A",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#0F2A56",
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "9999px",
              background: "#0F766E",
              display: "flex",
            }}
          />
          THE POLSCIENCE · UPSC PSIR &amp; POLITY
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "920px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              lineHeight: 1.08,
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: "#0F172A",
            }}
          >
            {heading}
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#475569",
            }}
          >
            {description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #CBD5E1",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#0F2A56",
            fontWeight: 600,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Shashank Tyagi"
                width={44}
                height={44}
                style={{
                  borderRadius: "9999px",
                  objectFit: "cover",
                  border: "2px solid #FFFFFF",
                }}
              />
            ) : null}
            <span>From the Desk of Shashank Tyagi</span>
          </div>
          <span style={{ color: "#0F766E" }}>
            {yearsLabel}+ Years · {studentsLabel} Mentored
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
