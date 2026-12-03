import type { Metadata } from "next";
import { Highlights } from "@/components/landing/bento";
import { Reveal } from "@/components/landing/reveal";
import { pageMeta, COUNT } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Components",
  description: `The highlights of Fabric Kit: a cloth map, orbs in 1-bit dots, goo, gradients and more, each playing live. ${COUNT} components and variants, free to copy into your React project.`,
  path: "/docs",
});

/** The docs' first page: the components that show the library off, in a bento. Each opens its page. */
export default function DocsHome() {
  return (
    <div className="docs-wide">
      <header className="mb-8">
        <h1 className="m-0 text-[22px] font-medium tracking-[-0.01em] text-[var(--fabric-text)]">Highlights</h1>
        <p className="doc-p mt-2">
          The ones that show off fabric, dither and goo, playing on their own. Pick one to open it, or browse every
          component in the sidebar.
        </p>
      </header>
      <Highlights />
      <Reveal />
    </div>
  );
}
