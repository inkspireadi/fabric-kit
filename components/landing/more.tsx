import type * as React from "react";
import Link from "next/link";
import { Words } from "./reveal";
import { Accordion, AccordionItem } from "@/components/fabricui/accordion";
import { AddCommand } from "@/components/docs/install";
import { CodeBlock } from "@/components/docs/code-block";
import { SITE_URL } from "@/lib/docs";

// what `add map` writes into a project (from the registry: the map, the engines it uses, and the theme)
const TREE = `components/fabricui/
  map.tsx
  map.css
lib/fabricui/
  map-engine.js
  cloth-drop.js
  dither.js
  mount.js
app/globals.css  + theme`;

const STEPS = [
  ["Run one command", "The shadcn CLI fetches the component and everything it needs."],
  ["It lands as source", "Plain files in your repo, next to your own components. No package to update."],
  ["Change anything", "Edit the markup, the motion, the colours. It's your code now."],
];

/**
 * The way in: one panel, the idea on the left (one command, then it's
 * yours, in three steps), and on the right the command itself and what it
 * writes into your project.
 */
export function Install() {
  return (
    <section aria-labelledby="install-title" className="mx-auto max-w-[1400px] px-6 pb-32">
      <div data-reveal="up" className="land-install grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 p-12 max-lg:grid-cols-1 max-lg:gap-10 max-md:p-7">
        <div className="flex flex-col">
          <h2 id="install-title" data-reveal="words" style={{ "--d": "150ms" } as React.CSSProperties} className="m-0 text-[36px] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--fabric-text)] max-md:text-[30px]">
            <Words text="One command." /><br /><Words text="Then it’s yours." from={2} />
          </h2>
          <p data-reveal="blur" style={{ "--d": "350ms" } as React.CSSProperties} className="mb-0 mt-4 max-w-[400px] text-pretty text-[15px] leading-[1.55] text-[var(--fabric-text-dim)]">
            No package to install and keep up with. Each component is copied into your project, where you can read it, change it, and ship it.
          </p>
          <ol className="m-0 mt-10 flex list-none flex-col p-0">
            {STEPS.map(([title, text], i) => (
              <li key={title} data-reveal="up" style={{ "--d": `${450 + i * 100}ms` } as React.CSSProperties} className="land-step">
                <span className="land-step__n">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-[14.5px] font-medium text-[var(--fabric-text)]">{title}</span>
                  <span className="mt-1 block text-[13.5px] leading-[1.5] text-[var(--fabric-text-dim)]">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href="/docs/installation" className="mt-auto inline-flex w-fit pt-8 text-[13.5px] text-[var(--fabric-text-mid)] underline decoration-[var(--fabric-text-faint)] underline-offset-4 transition-colors hover:text-[var(--fabric-text)]">
            Read the installation guide
          </Link>
        </div>
        <div data-reveal="up" style={{ "--d": "300ms" } as React.CSSProperties} className="flex min-w-0 flex-col gap-4">
          <AddCommand target={`${SITE_URL}/r/map.json`} />
          {/* the file tree takes the column's spare height, so both sides end together */}
          <div className="land-tree flex-1">
            <CodeBlock code={TREE} lang="text" title="What lands in your project" />
          </div>
          <p className="m-0 text-[13px] text-[var(--fabric-text-dim)]">
            Swap <code className="inline-code">map</code> for any of the 34 components.
          </p>
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  {
    q: "Is Fabric Kit free?",
    a: ["Yes. Every component on this site is free to use. A few exclusive components may come later as a paid extra."],
  },
  {
    q: "How do I add a component?",
    a: ["Run one command with the shadcn CLI. It copies the component, its styles and the theme it needs straight into your project."],
  },
  {
    q: "What is it built with?",
    a: ["React 19, Next.js, Tailwind CSS 4 and TypeScript, shipped through the shadcn registry. The effects are plain canvas, WebGL and SVG: no animation library, nothing extra to install."],
  },
  {
    q: "What does my project need?",
    a: ["A React project with Tailwind CSS 4. If you don't use the shadcn CLI yet, it sets itself up the first time you add something."],
  },
  {
    q: "Can I change how a component looks or works?",
    a: ["Yes. It's plain source in your repo, so you can edit anything. Colours, radius and motion come from a small set of theme variables, so most changes are one line."],
  },
  {
    q: "Is it accessible?",
    a: ["Every component works with the keyboard and has proper labels for screen readers. With reduced motion turned on, the fabric, dither and goo effects step aside for simple, still states."],
  },
  {
    q: "Will the effects slow my site down?",
    a: ["The effects only run while something is moving and stop as soon as it settles. Nothing animates in the background."],
  },
];

/** Common questions, in the library's own Accordion. */
export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="mx-auto max-w-[1400px] px-6 pb-32">
      <h2 id="faq-title" data-reveal="words" className="m-0 text-center text-[36px] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--fabric-text)] max-md:text-[30px]">
        <Words text="Questions" />
      </h2>
      <div data-reveal="up" style={{ "--d": "150ms" } as React.CSSProperties} className="land-faq mx-auto mt-10 max-w-[640px]">
        <Accordion id="landing-faq" defaultValue={0}>
          {FAQ.map(f => (
            <AccordionItem key={f.q} title={f.q}>
              {f.a.map(p => <p key={p}>{p}</p>)}
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
