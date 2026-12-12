"use client";

import * as React from "react";
import { flushSync } from "react-dom";

import { THEME_KEY as KEY } from "@/lib/theme";

// the site's theme, kept in localStorage and on <html data-theme>
const listeners = new Set<() => void>();
const store = {
  subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  get: () => { try { return localStorage.getItem(KEY) === "light" ? "light" : "dark"; } catch { return "dark"; } },
  set(t: "light" | "dark") { try { localStorage.setItem(KEY, t); } catch {} listeners.forEach(fn => fn()); },
};

/**
 * Switch the site's theme in one smooth step: the page cross-fades from the
 * old look to the new (a view transition), and while it changes over, CSS
 * transitions are held, so nothing eases from one colour to the other on its
 * own schedule (no element lagging behind the rest). Canvases redraw in the
 * new colours as they see <html data-theme> change.
 */
function switchTo(t: "light" | "dark", instant = false) {
  if (t === store.get()) return;
  const html = document.documentElement;
  const apply = () => {
    html.setAttribute("data-theme-switching", "");
    if (t === "light") html.dataset.theme = "light"; else delete html.dataset.theme;
    flushSync(() => store.set(t));
  };
  // transitions back on once the new colours have been painted
  const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => html.removeAttribute("data-theme-switching")));
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (instant || !doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(); settle(); return; }
  doc.startViewTransition(apply).finished.finally(settle);
}

/** The site's theme, and a way to set it: at once, with no cross-fade, as a light switch would (the Pull Cord's demo). */
export function useSiteTheme() {
  const theme = React.useSyncExternalStore(store.subscribe, store.get, () => "dark");
  return [theme, (t: "light" | "dark") => switchTo(t, true)] as const;
}

/** Light / dark, for the whole site (the docs and the landing page). */
export function ThemeToggle() {
  const theme = React.useSyncExternalStore(store.subscribe, store.get, () => "dark");
  // a layout effect, so <html> has its theme before the components after the sidebar draw
  // (canvases that read the theme as they mount, like the avatars' weave)
  React.useLayoutEffect(() => {
    const html = document.documentElement;
    if (theme === "light") html.dataset.theme = "light"; else delete html.dataset.theme;
  }, [theme]);
  const light = theme === "light";
  const opt = "relative z-[1] grid size-[25px] place-items-center rounded-full outline-none transition-colors duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-visible:[outline:var(--fabric-focus)] [&>svg]:size-4 [&>svg]:transition-transform [&>svg]:duration-[600ms] [&>svg]:ease-[cubic-bezier(0.16,1,0.3,1)]";
  const tone = (on: boolean) => on ? "text-[var(--fabric-text)]" : "text-[var(--fabric-text-dim)] hover:text-[var(--fabric-text)]";
  // a pill with the two choices; the thumb slides to the one in use and its icon turns
  return (
    <div role="radiogroup" aria-label="Colour theme" data-theme-toggle="" className="relative flex h-7 w-[53px] items-center rounded-full bg-[var(--docs-raised)] p-[1.5px]">
      <span aria-hidden="true" className={`absolute left-[1.5px] top-[1.5px] size-[25px] rounded-full bg-[rgb(255_255_255/0.1)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)] transition-transform duration-[320ms] ease-[cubic-bezier(0.16,1,0.3,1)] light:bg-white light:shadow-[inset_0_0_0_1px_#ededed] ${light ? "" : "translate-x-[25px]"}`} />
      <button type="button" role="radio" aria-checked={light} aria-label="Light theme" className={`${opt} ${tone(light)} ${light ? "[&>svg]:rotate-90" : ""}`} onClick={() => switchTo("light")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z" />
          <path d="M12 2V3.5M12 20.5V22M19.0708 19.0713L18.0101 18.0106M5.98926 5.98926L4.9286 4.9286M22 12H20.5M3.5 12H2M19.0713 4.92871L18.0106 5.98937M5.98975 18.0107L4.92909 19.0714" />
        </svg>
      </button>
      <button type="button" role="radio" aria-checked={!light} aria-label="Dark theme" className={`${opt} ${tone(!light)} ${light ? "" : "[&>svg]:-rotate-[24deg]"}`} onClick={() => switchTo("dark")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21.5 14.0784C20.3003 14.7189 18.9301 15.0821 17.4751 15.0821C12.7491 15.0821 8.91792 11.2509 8.91792 6.52485C8.91792 5.06986 9.28105 3.69968 9.92163 2.5C5.66765 3.49698 2.5 7.31513 2.5 11.8731C2.5 17.1899 6.8101 21.5 12.1269 21.5C16.6849 21.5 20.503 18.3324 21.5 14.0784Z" />
        </svg>
      </button>
    </div>
  );
}
