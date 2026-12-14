import { ImageResponse } from "next/og";
import { MARK_PATH } from "@/components/brand-mark";

// built once, with the rest of the site
export const dynamic = "force-static";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The home-screen icon: the mark, light on the site's dark. */
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0c0c0c" }}>
      <svg width="100" height="100" viewBox="0 0 26 26"><path d={MARK_PATH} fill="#ececec" /></svg>
    </div>,
    size,
  );
}
