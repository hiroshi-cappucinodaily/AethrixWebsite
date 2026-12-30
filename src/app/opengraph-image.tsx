import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { company } from "@/data/site";

export const alt = `${company.name}: ${company.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Preview image shown when the site is shared on LinkedIn, Slack and similar. */
export default async function OpenGraphImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/aethrixgroup-logo-tile.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#00463c", color: "#fff", padding: "70px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, color: "#e6f5c8" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only supports plain img */}
          <img src={`data:image/png;base64,${logo}`} alt="" width={84} height={84} />
          {company.name}
        </div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.08, marginTop: 40, maxWidth: 1000 }}>{company.headline}</div>
        <svg width="1200" height="150" viewBox="0 0 1200 150" style={{ position: "absolute", left: 0, bottom: 40 }}>
          <path d="M0 40H500L570 110H1200" fill="none" stroke="#e6f5c8" strokeWidth="14" />
          <path d="M0 126H1200" fill="none" stroke="#ff6f59" strokeWidth="14" />
          <circle cx="240" cy="40" r="14" fill="#00463c" stroke="#fff" strokeWidth="7" />
          <circle cx="240" cy="126" r="14" fill="#00463c" stroke="#fff" strokeWidth="7" />
          <rect x="826" y="95" width="28" height="46" rx="14" fill="#00463c" stroke="#fff" strokeWidth="7" />
        </svg>
      </div>
    ),
    size,
  );
}
