"use client";

import * as React from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Heavy, gliding scroll for wheels and trackpads: the page eases toward where
 * you scrolled instead of jumping there. Touch keeps the phone's own scrolling,
 * and anyone who asks for reduced motion gets plain scrolling. Lists and panels
 * that scroll on their own (the docs sidebar, a menu) still take the wheel.
 */
export function SmoothScroll() {
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.075,                 // lower is heavier: 0.1 is Lenis's default
      allowNestedScroll: true,
      anchors: true,               // in-page links glide too
      stopInertiaOnNavigate: true, // a link mid-glide lands at the top of the next page
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
