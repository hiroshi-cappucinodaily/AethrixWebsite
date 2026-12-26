import { ImageResponse } from "next/og";
import { company } from "@/data/site";

export const alt = `${company.name}: ${company.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Preview image shown when the site is shared on LinkedIn, Slack and similar. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#00463c", color: "#fff", padding: "70px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, color: "#e6f5c8" }}>
          <svg viewBox="206 232 612 560" width="61" height="56">
            <path d="M426 232H598L818 792H646L512 451 378 792H206Z" fill="#e6f5c8" />
            <path d="M512 560 603 792H421Z" fill="#ff6f59" />
          </svg>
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
