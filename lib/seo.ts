import type { Metadata } from "next";

/** Where the site lives (the registry and install commands use the same). */
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fabrickit.org";
export const NAME = "Fabric Kit";
export const TAGLINE = "Components that move like real material";
export const X_HANDLE = "@AdityaSur11";
/** Components counted with their variants (each slide on a component's page): the hero badge and the descriptions say it. */
export const COUNT = 100;

/**
 * A page's metadata: its title and description, its canonical address, and the
 * same for link previews (Open Graph, and X). Next fills in the preview image
 * from the nearest opengraph-image file.
 */
const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${NAME}: ${TAGLINE}` };

export function pageMeta({ title, description, path, absoluteTitle = false, ownImage = false }: { title: string; description: string; path: string; absoluteTitle?: boolean; ownImage?: boolean }): Metadata {
  // ownImage: the page has its own opengraph-image file (the home page, each component's page)
  const og = ownImage ? {} : { images: [SHARE_IMAGE] };
  const tw = ownImage ? {} : { images: [SHARE_IMAGE.url] };
  const full = absoluteTitle ? title : `${title} · ${NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    // the site's preview image, for pages without their own: setting openGraph here would
    // otherwise drop the one they inherit (and given here, it would beat a page's own file)
    openGraph: { type: "website", siteName: NAME, locale: "en_US", url: path, title: full, description, ...og },
    twitter: { card: "summary_large_image", creator: X_HANDLE, title: full, description, ...tw },
  };
}

/** Structured data for search engines, as a script tag's contents. */
export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
