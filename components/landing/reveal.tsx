"use client";

import * as React from "react";

/**
 * Entrances for the landing page. Anything marked `data-reveal` starts hidden
 * (only when scripts run, so the page still reads without them) and comes in
 * the first time it scrolls into view: this marks it `data-in`, once. The kind
 * of entrance is the attribute's value (see landing.css); `--d` delays it.
 */
export function Reveal() {
  React.useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])")];
    const show = (el: Element) => el.setAttribute("data-in", "");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(show); return; }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

/** A heading whose words come in one after another (with `data-reveal="words"` on it); `from` carries the count on across a line break. */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((w, i) => (
    <React.Fragment key={i}>
      <span className="rv-w" style={{ "--w": from + i } as React.CSSProperties}>{w}</span>{" "}
    </React.Fragment>
  ));
}
