import { ogImage, OG_SIZE } from "@/lib/og";
import { NAME, TAGLINE } from "@/lib/seo";

// built once, with the rest of the site
export const dynamic = "force-static";

export const alt = "Fabric Kit: components that move like real material";
export const size = OG_SIZE;
export const contentType = "image/png";

/** The site's link preview (pages without their own use it too). */
export default function Image() {
  return ogImage({ title: NAME, line: TAGLINE });
}
