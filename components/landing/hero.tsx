import { ThemeToggle } from "@/components/docs/theme-toggle";
import type * as React from "react";
import Link from "next/link";
import { Words } from "./reveal";
import { FabricField } from "./fabric-field";
import "@/components/fabricui/button.css";
import { Badge } from "@/components/fabricui/badge";
import { COUNT } from "@/lib/seo";

// the library's own small buttons, on links (same classes the Button component uses)
// the code (the repo is private for now: make it public before launch, or this link will 404 for visitors)
const GITHUB = "https://github.com/inkspireadi/fabric-ui";

const btn = (look: "primary" | "ghost") => `fui-btn fui-btn--${look} fui-btn--sm`;

// the pages people look for
const LINKS = [
  ["Components", "/docs/button"],
  ["Docs", "/docs/installation"],
  ["Privacy", "/privacy"],
  ["Terms", "/terms"],
] as const;

/** The top bar: the mark and name with the links beside it, and the way in. */
export function Nav() {
  return (
    <header data-reveal="down" className="relative z-10 flex h-14 w-full items-center justify-between px-5 md:px-6">
      <div className="flex items-center gap-10">
        <Link href="/" className="flex items-center gap-2.5 text-[14.5px] font-medium text-[var(--fabric-text)]">
          <span className="size-[22px] rounded-[7px] bg-[var(--fabric-text)]" aria-hidden="true" />
          Fabric Kit
        </Link>
        <nav aria-label="Main" className="flex items-center gap-7 text-[14px] text-[var(--fabric-text-mid)] max-md:hidden">
          {LINKS.map(([label, href]) => (
            <Link key={href} className="transition-colors hover:text-[var(--fabric-text)]" href={href}>{label}</Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-3">
      <ThemeToggle />
      <a href={GITHUB} target="_blank" rel="noreferrer" className={btn("primary")}>
        {/* the GitHub mark (the brand's own logo, filled, not an outline icon) */}
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
        GitHub
      </a>
      </div>
    </header>
  );
}

/**
 * The hero: what it is in one line, the three effects lit up, and one way
 * in. Behind it, a sheet of the library's cloth gives a little under the pointer.
 */
export function Hero() {
  const lit = "text-[var(--fabric-text)]";
  return (
    // rv-load: its entrances play as the page paints, not once scripts have run (landing.css)
    <section className="rv-load relative isolate overflow-hidden">
      <FabricField className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
      <Nav />
      <div className="mx-auto flex max-w-[1200px] flex-col items-center px-6 pb-24 pt-28 text-center max-sm:pt-20">
        <div data-reveal="blur" className="mb-5"><Badge>{COUNT} components &amp; variants <Link href="/docs/button" className="text-[var(--fabric-text)]">Free to use</Link></Badge></div>
        <h1 data-reveal="words" style={{ "--d": "120ms" } as React.CSSProperties} className="m-0 max-w-[620px] text-balance text-[44px] font-medium leading-[1.02] tracking-[-0.03em] text-[var(--fabric-text)] max-sm:text-[34px]">
          <Words text="Components that move like real material" />
        </h1>
        <p data-reveal="blur" style={{ "--d": "420ms" } as React.CSSProperties} className="mb-0 mt-3 max-w-[520px] text-pretty text-[15px] leading-[1.5] text-[var(--fabric-text-dim)]">
          A React library built on three effects: <span className={lit}>fabric</span>, <span className={lit}>dither</span> and <span className={lit}>goo</span>.
          Copy any component into your project with one command. It&apos;s yours from there.
        </p>
        <div data-reveal="up" style={{ "--d": "560ms" } as React.CSSProperties} className="mt-6 flex items-center gap-2">
          <Link href="/docs/button" className={btn("primary")}>Browse components</Link>
        </div>
      </div>
    </section>
  );
}
