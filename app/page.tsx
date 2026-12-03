import type { Metadata } from "next";
import { pageMeta, jsonLd, SITE, NAME, TAGLINE } from "@/lib/seo";
import { docs } from "@/lib/docs";
import { Hero } from "@/components/landing/hero";
import { Bento } from "@/components/landing/bento";
import { Testimonials } from "@/components/landing/testimonials";
import { Install, Faq } from "@/components/landing/more";
import { Signup } from "@/components/landing/signup";
import { Footer } from "@/components/landing/footer";
import { Credit } from "@/components/landing/credit";
import { Reveal } from "@/components/landing/reveal";

export const metadata: Metadata = pageMeta({
  title: `${NAME} · ${TAGLINE}`,
  absoluteTitle: true,
  description: `A free React component library built on three effects: fabric, dither and goo. Copy any of ${docs.length} components into your project with one command.`,
  path: "/",
});

/** The landing page: the hero, then the components, playing. */
export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--docs-bg)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: NAME, description: TAGLINE, inLanguage: "en" },
          {
            "@type": "SoftwareSourceCode", name: NAME, url: SITE, description: `A free React component library built on fabric, dither and goo: ${docs.length} components, copied into your project with one command.`,
            programmingLanguage: ["TypeScript", "React"], runtimePlatform: "Web browser", isAccessibleForFree: true,
          },
        ],
      })} />
      <Hero />
      <Bento />
      <Testimonials />
      <Install />
      <Faq />
      <Signup />
      <Footer />
      <Credit />
      <Reveal />
    </main>
  );
}
