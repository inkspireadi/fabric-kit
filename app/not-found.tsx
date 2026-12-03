import Link from "next/link";
import { Nav } from "@/components/landing/hero";
import { Footer } from "@/components/landing/footer";
import { Reveal } from "@/components/landing/reveal";
import "@/components/fabricui/button.css";

export const metadata = { title: "Page not found" };

/** Any address that isn't a page: say so, and the ways back in. */
export default function NotFound() {
  return (
    <main className="min-h-screen bg-[var(--docs-bg)]">
      <Nav />
      <div className="mx-auto flex max-w-[640px] flex-col items-center px-6 pb-32 pt-32 text-center">
        <p className="m-0 text-[13.5px] text-[var(--fabric-text-dim)]">404</p>
        <h1 className="m-0 mt-3 text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--fabric-text)]">This page isn&apos;t here</h1>
        <p className="mb-0 mt-3 text-[15px] leading-[1.55] text-[var(--fabric-text-dim)]">It may have moved, or the address has a typo.</p>
        <div className="mt-7 flex gap-2">
          <Link href="/" className="fui-btn fui-btn--primary fui-btn--sm">Home</Link>
          <Link href="/docs/button" className="fui-btn fui-btn--ghost fui-btn--sm">Browse components</Link>
        </div>
      </div>
      <Footer />
      <Reveal />
    </main>
  );
}
