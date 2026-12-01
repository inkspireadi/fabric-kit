"use client";

import * as React from "react";
import { flushSync } from "react-dom";

const LINE = 12.5 * 1.7; // px: the code's line height (12.5px text, 1.7 leading)
const PAD = 16; // px: the space under the last line

/**
 * The highlighted code. Long lines wrap (no sideways scrolling); a long file
 * shows its first `collapseAt` lines under a soft fade, with a button to open
 * the rest. It opens and closes smoothly, and closing brings its top back
 * into view if you'd scrolled past it. With `src`, only the lines on show came
 * with the page: the whole file is fetched the first time it's opened.
 */
export function CodeBody({ html, lines, collapseAt, src }: { html: string; lines: number; collapseAt?: number; src?: string }) {
  // only worth folding when there's a fair bit more to see
  const folds = collapseAt !== undefined && lines > collapseAt + 4;
  const [open, setOpen] = React.useState(false);
  const [body, setBody] = React.useState(html);
  const [loading, setLoading] = React.useState(false);
  const whole = React.useRef(!src);
  const box = React.useRef<HTMLDivElement>(null);
  const shut = Math.round(collapseAt! * LINE + PAD);

  // the height is the element's own (React sets the folded height once and leaves it):
  // it glides between the folded height and the code's full height
  const toggle = () => {
    const el = box.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!open) {
      const expand = () => {
        setOpen(true);
        el.style.maxHeight = reduce ? "none" : `${el.scrollHeight}px`;   // then "none" once it's there
      };
      if (whole.current) return expand();
      // the rest of the file, the first time: put it in, then open to its full height
      setLoading(true);
      fetch(src!).then(r => r.json()).then((d: { html: string }) => {
        whole.current = true;
        flushSync(() => { setBody(d.html); setLoading(false); });
        expand();
      }).catch(() => setLoading(false));
    } else {
      // keep the block's top on screen when closing a long one
      const top = el.parentElement!.getBoundingClientRect().top;
      if (top < 0) window.scrollBy({ top: top - 24, behavior: reduce ? "auto" : "smooth" });
      setOpen(false);
      el.style.maxHeight = `${el.scrollHeight}px`;
      void el.offsetHeight;
      el.style.maxHeight = `${shut}px`;
    }
  };

  return (
    <div className="relative">
      <div
        ref={box}
        className="code overflow-hidden px-4 pb-4 text-[12.5px] leading-[1.7] transition-[max-height] duration-[420ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        style={folds ? { maxHeight: shut } : undefined}
        onTransitionEnd={() => { if (open && box.current) box.current.style.maxHeight = "none"; }}
        dangerouslySetInnerHTML={{ __html: body }}
      />
      {folds && !open && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[var(--fabric-surface)]" />
      )}
      {folds && (
        <div className={open ? "flex justify-center pb-4" : "absolute inset-x-0 bottom-4 flex justify-center"}>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-busy={loading || undefined}
            className="group inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--fabric-raised)] pl-3.5 pr-2.5 text-[12.5px] text-[var(--fabric-text-mid)] shadow-[var(--fabric-edge)] transition-colors hover:bg-[var(--fabric-raised-hi)] hover:text-[var(--fabric-text)] focus-visible:outline-[var(--fabric-focus)]"
          >
            {open ? "Show less" : loading ? "Loading…" : `Show all ${lines} lines`}
            <svg viewBox="0 0 24 24" className={`size-[14px] transition-transform duration-300 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
