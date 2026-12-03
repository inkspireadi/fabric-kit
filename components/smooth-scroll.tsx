"use client";

import * as React from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Heavy, gliding scroll for wheels and trackpads: the page eases toward where
 * you scrolled instead of jumping there. Touch keeps the phone's own scrolling,
 * and anyone who asks for reduced motion gets plain scrolling. Lists and panels
 * that scroll on their own (the docs sidebar, a menu) keep the wheel to themselves.
 */
export function SmoothScroll() {
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.075,                 // lower is heavier: 0.1 is Lenis's default
      // anything that scrolls on its own (the docs sidebar, a long menu) keeps the wheel entirely,
      // with the browser's own scrolling: the page never moves under it
      prevent: scrollsOnItsOwn,
      anchors: true,               // in-page links glide too
      stopInertiaOnNavigate: true, // a link mid-glide lands at the top of the next page
    });
    return () => lenis.destroy();
  }, []);
  return null;
}

function scrollsOnItsOwn(node: HTMLElement) {
  if (node === document.body || node === document.documentElement) return false;
  if (node.scrollHeight <= node.clientHeight) return false;
  const y = getComputedStyle(node).overflowY;
  return y === "auto" || y === "scroll";
}
