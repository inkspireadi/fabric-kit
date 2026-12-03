import type * as React from "react";
import { Nav } from "./hero";
import { Footer } from "./footer";
import { Reveal } from "./reveal";

/** A page of small print (Privacy, Terms): the site's bar, the text, the footer. */
export function Legal({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[var(--docs-bg)]">
      <Nav />
      <article className="legal mx-auto max-w-[640px] px-6 pb-24 pt-20">
        <h1 className="m-0 text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--fabric-text)]">{title}</h1>
        <p className="mb-0 mt-3 text-[13.5px] text-[var(--fabric-text-dim)]">Last updated {updated}</p>
        {children}
      </article>
      <Footer />
      <Reveal />
    </main>
  );
}

/** One part of it: a heading and its paragraphs. */
export function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="m-0 text-[17px] font-medium tracking-[-0.01em] text-[var(--fabric-text)]">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 text-[15px] leading-[1.65] text-[var(--fabric-text-mid)] [&_a]:text-[var(--fabric-text)] [&_a]:underline [&_a]:underline-offset-[3px] [&_p]:m-0 [&_ul]:m-0 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:marker:text-[var(--fabric-text-faint)]">
        {children}
      </div>
    </section>
  );
}
