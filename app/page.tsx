import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { Bento } from "@/components/landing/bento";
import { Testimonials } from "@/components/landing/testimonials";
import { Install, Faq } from "@/components/landing/more";
import { Signup } from "@/components/landing/signup";
import { Footer } from "@/components/landing/footer";
import { Credit } from "@/components/landing/credit";
import { Reveal } from "@/components/landing/reveal";

export const metadata: Metadata = {
  title: { absolute: "Fabric Kit · Components that move like real material" },
  description: "A free React component library built on three effects: fabric, dither and goo. Copy any of 34 components into your project with one command.",
};

/** The landing page: the hero, then the components, playing. */
export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--docs-bg)]">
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
