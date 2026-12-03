import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The home-screen icon: the mark, light on the site's dark. */
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0c0c0c" }}>
      <div style={{ width: 104, height: 104, borderRadius: 30, background: "#ececec" }} />
    </div>,
    size,
  );
}
