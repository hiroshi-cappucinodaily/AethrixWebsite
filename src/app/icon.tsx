import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Same mark as public/brand/aethrixgroup-icon.svg, cropped closer so it reads in a browser tab. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#00463c", borderRadius: 14 }}>
        <svg viewBox="206 232 612 560" width="48" height="44">
          <path d="M426 232H598L818 792H646L512 451 378 792H206Z" fill="#e6f5c8" />
          <path d="M512 560 603 792H421Z" fill="#ff6f59" />
        </svg>
      </div>
    ),
    size,
  );
}
