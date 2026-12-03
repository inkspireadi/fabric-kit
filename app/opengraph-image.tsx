import { ogImage, OG_SIZE } from "@/lib/og";
import { TAGLINE } from "@/lib/seo";
import { docs } from "@/lib/docs";

export const alt = "Fabric Kit: components that move like real material";
export const size = OG_SIZE;
export const contentType = "image/png";

/** The site's link preview (pages without their own use it too). */
export default function Image() {
  return ogImage({ kicker: `A free React library · ${docs.length} components`, title: TAGLINE, line: "Built on three effects: fabric, dither and goo. Copy any component into your project with one command.", path: "/" });
}
