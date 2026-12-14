import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";
import { docs } from "@/lib/docs";

// built once, with the rest of the site
export const dynamic = "force-static";

/** Every page: the landing, installation, each component, and the small print. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/docs`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/docs/installation`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...docs.map(d => ({ url: `${SITE}/docs/${d.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
