import type { Metadata } from "next";

/** Where the site lives (the registry and install commands use the same). */
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fabrickit.org";
export const NAME = "Fabric Kit";
export const TAGLINE = "Components that move like real material";
export const X_HANDLE = "@AdityaSur11";
/** Components counted with their variants (each slide on a component's page): the hero badge and the descriptions say it. */
export const COUNT = 91;

/**
 * A page's metadata: its title and description, its canonical address, and the
 * same for link previews (Open Graph, and X). Next fills in the preview image
 * from the nearest opengraph-image file.
 */
export function pageMeta({ title, description, path, absoluteTitle = false }: { title: string; description: string; path: string; absoluteTitle?: boolean }): Metadata {
  const full = absoluteTitle ? title : `${title} · ${NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: NAME, locale: "en_US", url: path, title: full, description },
    twitter: { card: "summary_large_image", creator: X_HANDLE, title: full, description },
  };
}

/** Structured data for search engines, as a script tag's contents. */
export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
