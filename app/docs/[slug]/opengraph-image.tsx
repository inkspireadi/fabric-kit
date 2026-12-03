import { ogImage, OG_SIZE } from "@/lib/og";
import { docs, docBySlug } from "@/lib/docs";

export const alt = "A Fabric Kit component";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return docs.map(d => ({ slug: d.slug }));
}

/** A component page's link preview: its name and what it does. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const doc = docBySlug((await params).slug);
  return ogImage({ kicker: "React component", title: doc?.title ?? "Fabric Kit", line: doc?.description ?? "", path: `/docs/${doc?.slug ?? ""}` });
}
