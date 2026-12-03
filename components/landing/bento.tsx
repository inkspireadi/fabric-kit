"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/fabricui/button";
import { GooSlider } from "@/components/fabricui/goo-slider";
import { GooLiquid } from "@/components/fabricui/goo-liquid";
import { HoldToDelete, type HoldToDeleteHandle } from "@/components/fabricui/hold-to-delete";
import { Avatar, AvatarSpeaker } from "@/components/fabricui/avatar";
import { ProgressRing } from "@/components/fabricui/progress";
import { Gradient, GRADIENT_COLORS, type GradientColorName } from "@/components/fabricui/gradient";
import { FoldMap, type FoldMapHandle } from "@/components/fabricui/map";
import { ClothDrop } from "@/lib/fabricui/cloth-drop";
import { Dropzone, type DropzoneHandle } from "@/components/fabricui/dropzone";
import { Scrubber } from "@/components/fabricui/scrubber";
import { Moon } from "@/components/fabricui/moon";
import { Ripple } from "@/components/fabricui/ripple";
import { Drape } from "@/components/fabricui/drape";
import { Field, FieldLabel, FieldHint } from "@/components/fabricui/input";
import { Textarea } from "@/components/fabricui/textarea";
import { FILES } from "@/demos/hold-to-delete-demo";
import { MB, fakeUpload, CLIP, Svg } from "@/demos/dropzone-demo";
import { TALK } from "@/demos/scrubber-demo";
import { WORDS } from "@/demos/secret-reveal-demo";
import { SecretReveal } from "@/components/fabricui/secret-reveal";
import "@/demos/map-demo.css";
import "@/demos/dropzone-demo.css";
import "@/demos/scrubber-demo.css";
import "@/demos/textarea-demo.css";
import "./landing.css";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs `f` once the visitor has done anything (scrolled, moved the pointer, touched, typed): the
 * tiles play only from then. While the page is still loading nobody is watching them, and on a
 * slow phone their cloth would compete with the page getting started. Returns a cancel.
 */
let engaged = false;
const waiting = new Set<() => void>();
const ENGAGE = ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "keydown"] as const;
function engage() {
  if (engaged) return;
  engaged = true;
  ENGAGE.forEach(e => removeEventListener(e, engage, true));
  waiting.forEach(f => f());
  waiting.clear();
}
function onceEngaged(f: () => void): () => void {
  if (engaged) { f(); return () => {}; }
  if (!waiting.size) ENGAGE.forEach(e => addEventListener(e, engage, { capture: true, passive: true }));
  waiting.add(f);
  return () => { waiting.delete(f); };
}

/**
 * Runs `step` every `ms` while the tile is on screen (and never with reduced
 * motion), so the bento plays itself without costing anything off screen.
 */
function useLoop(ref: React.RefObject<HTMLElement | null>, ms: number, step: () => void) {
  const fn = React.useRef(step);
  React.useEffect(() => { fn.current = step; });
  React.useEffect(() => {
    if (reduced()) return;
    let t: ReturnType<typeof setInterval> | undefined, gate = () => {};
    const io = new IntersectionObserver(([e]) => {
      clearInterval(t); gate();
      if (e.isIntersecting) gate = onceEngaged(() => { t = setInterval(() => fn.current(), ms); });
    }, { threshold: 0.5 });   // mostly on screen: one just peeking in (under the hero, say) waits
    io.observe(ref.current!);
    return () => { clearInterval(t); gate(); io.disconnect(); };
  }, [ref, ms]);
}

type Play = {
  /** Wait; throws (ending the run) if the show has been stopped meanwhile. */
  wait: (ms: number) => Promise<void>;
  /** Push in on an element (or a point, in client px) so it sits in the middle; null eases back out. */
  zoom: (at: Element | { x: number; y: number } | null, scale?: number) => void;
  q: <T extends Element = HTMLElement>(sel: string) => T | null;
  /** Something to undo if the show is stopped part way (a press let go, a menu closed). */
  undo: (fn: () => void) => void;
};

/**
 * A tile's little film, played live: `script` runs over and over while the
 * tile is on screen, and can push the camera in on a detail (a slow eased
 * zoom, like a product video) and back out. Off screen it stops and the
 * camera resets. When the tile changes size it stops, lets go of anything
 * held, and starts again from the top once the size settles, so a resize
 * never leaves it half way. Never with reduced motion.
 */
function usePlay(ref: React.RefObject<HTMLElement | null>, script: (p: Play) => Promise<void>) {
  const fn = React.useRef(script);
  React.useEffect(() => { fn.current = script; });
  React.useEffect(() => {
    if (reduced()) return;
    const tile = ref.current!;
    const cam = tile.querySelector<HTMLElement>(".bento-zoom")!;
    let run = 0, seen = false, sized = false;
    let undos: (() => void)[] = [];
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const zoom: Play["zoom"] = (at, scale = 1.8) => {
      if (!at) { cam.style.transform = ""; return; }
      // measured with the camera at rest (every script eases out before it pushes in again)
      const c = cam.getBoundingClientRect();
      let x: number, y: number;
      if (at instanceof Element) { const r = at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
      else ({ x, y } = at);
      x -= c.left; y -= c.top;
      cam.style.transform = `translate(${(c.width / 2 - x * scale).toFixed(1)}px, ${(c.height / 2 - y * scale).toFixed(1)}px) scale(${scale})`;
    };
    const q: Play["q"] = sel => tile.querySelector(sel);
    const start = () => {
      const me = ++run;
      const wait = (ms: number) => new Promise<void>((res, rej) => {
        const t = setTimeout(() => { timers.delete(t); if (me === run) res(); else rej(new Error("stopped")); }, ms);
        timers.add(t);
      });
      const undo = (f: () => void) => { undos.push(f); };
      (async () => {
        try {
          while (me === run) {
            undos = [];
            const t0 = performance.now();
            await fn.current({ wait, zoom, q, undo });
            // a round that ended at once (its component not built yet): wait, never spin
            if (performance.now() - t0 < 100) await wait(300);
          }
        }
        catch { /* stopped */ }
      })();
    };
    const stop = () => {
      run++;
      timers.forEach(clearTimeout); timers.clear();
      for (const f of undos.splice(0)) { try { f(); } catch { /* already let go */ } }
      cam.style.transition = "none"; cam.style.transform = ""; void cam.offsetWidth; cam.style.transition = "";
    };
    let gate = () => {};
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen) { seen = true; gate = onceEngaged(() => { if (seen) start(); }); }
      else if (!e.isIntersecting && seen) { seen = false; gate(); stop(); }
    }, { threshold: 0.5 });   // mostly on screen: one just peeking in (under the hero, say) waits
    io.observe(tile);
    // a new size: stop, let go, and start again from the top once it settles
    let again: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      if (!sized) { sized = true; return; }
      if (!seen) return;
      stop();
      clearTimeout(again);
      again = setTimeout(() => { if (seen) gate = onceEngaged(() => { if (seen) start(); }); }, 400);
    });
    ro.observe(tile);
    return () => { io.disconnect(); ro.disconnect(); clearTimeout(again); gate(); stop(); };
  }, [ref]);
}

/** Lets go of focus a show moved (a menu opening, an Undo after a delete): the visitor didn't ask for it. */
function letGo(tile: HTMLElement | null) {
  const a = document.activeElement;
  if (tile && a instanceof HTMLElement && tile.contains(a)) a.blur();
}

/**
 * One tile: the live component in the middle, under a camera that can push in,
 * and its name and what it does under it (`back`: something filling the whole tile behind them). A showcase, like a product video:
 * the component plays itself and isn't for clicking (it's inert).
 */
const Tile = React.forwardRef<HTMLElement, { title?: string; meta?: string; className?: string; back?: React.ReactNode; href?: string; style?: React.CSSProperties; children: React.ReactNode }>(
  function Tile({ title, meta, className = "", back, href, style, children }, ref) {
    // the live component only as the tile comes near the screen (once): until then nothing is built,
    // drawn or simulated for it, so the page loads (and a slow phone starts) with just what's in view
    const [live, setLive] = React.useState(false);
    const own = React.useRef<HTMLElement | null>(null);
    const setRef = React.useCallback((el: HTMLElement | null) => {
      own.current = el;
      if (typeof ref === "function") ref(el); else if (ref) ref.current = el;
    }, [ref]);
    React.useEffect(() => {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLive(true); io.disconnect(); } }, { rootMargin: "300px 0px" });
      io.observe(own.current!);
      return () => io.disconnect();
    }, []);
    return (
      <article ref={setRef} data-reveal="tile" data-link={href ? "" : undefined} className={`bento-tile fui ${className}`} style={style}>
        {back && <div className="bento-back" inert>{back}</div>}
        <div className="bento-stage"><div className="bento-zoom" inert>{live && children}</div></div>
        {title && (
          <div className="bento-cap">
            <h3>{title}</h3>
            {meta && <p>{meta}</p>}
          </div>
        )}
        {/* the whole tile opens the component's page */}
        {href && <Link href={href} className="bento-open" aria-label={`${title ?? "Component"}: open it`} />}
      </article>
    );
  },
);

const WIDE = "col-span-2 max-md:col-span-1";
/** Where a tile sits and what it opens: on the landing page it keeps its own place; Highlights links it. */
type Place = { href?: string; className?: string; style?: React.CSSProperties };
const TALL = "row-span-2 max-md:row-span-1";

/**
 * The folded map: it unfolds a fold at a time; its corner gets a light tug
 * (the map's own grab: a small lift and ripple); then the pin hops to Dolores
 * Park (the map's own keys), its card popping out as cloth, and the camera
 * comes in on it; it hops back, and the map folds up. (Anything made of cloth
 * starts at rest: it measures the page as it starts; the camera only moves
 * once it's under way.)
 */
function Map({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const map = React.useRef<FoldMapHandle>(null);
  const home = React.useRef<string | null>(null);   // the pin's label at home, where every round starts
  usePlay(el, async ({ wait, zoom, q, undo }) => {
    const root = q(".fmap"), pin = q(".fmap__drop");
    if (!root || !pin) return wait(300);   // not built yet
    const key = (k: string) => pin.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
    const label = () => pin.getAttribute("aria-label");
    home.current ??= label();
    const goHome = () => { for (let i = 0; i < 12 && label() !== home.current; i++) key("ArrowLeft"); };
    // cut short (scrolled away, resized): fold it up and put the pin home, so the next round
    // starts as this one did, folded, and unfolds again
    undo(() => { key("Escape"); goHome(); void map.current?.close(); });
    await wait(1400);
    await map.current?.open();
    for (let i = 0; i < 40 && !root.hasAttribute("data-open"); i++) await wait(100);   // lying flat, ready to hold
    await wait(800);
    // a light tug on the lower right corner, seen whole (no camera): the cloth lifts a touch, ripples,
    // eases flat. Measured afresh every move: the page may scroll under the hand mid-tug
    const ev = (fx: number, fy: number, buttons = 1) => {
      const r = root.getBoundingClientRect();
      return { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerId: 1, pointerType: "mouse", button: 0, buttons };
    };
    // a gentler hand than the map's own, for this tug only (it barely lifts the corner), put back after
    const F = ClothDrop.FOLD as { liftBase: number; lift: number };
    const hand = { liftBase: F.liftBase, lift: F.lift };
    const putBack = () => Object.assign(F, hand);
    Object.assign(F, { liftBase: 1, lift: 0.05 });
    root.dispatchEvent(new PointerEvent("pointerdown", ev(0.9, 0.86)));
    undo(() => { window.dispatchEvent(new PointerEvent("pointerup", ev(0.9, 0.86, 0))); putBack(); });
    // the hand moves every frame on an eased curve (timer steps read as a jerky pull)
    await new Promise<void>(done => {
      const t0 = performance.now(), D = 1100;
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / D), e = t * t * t * (t * (t * 6 - 15) + 10);
        window.dispatchEvent(new PointerEvent("pointermove", ev(0.9 - 0.016 * e, 0.86 - 0.02 * e)));
        if (t < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    await wait(350);
    window.dispatchEvent(new PointerEvent("pointerup", ev(0.884, 0.84, 0)));
    await wait(1600);
    putBack();
    // the pin hops to the next place, its card popping out as cloth; once it has settled the camera
    //    comes in on pin and card, wherever they are; out again, the card folds away and the pin hops home
    key("ArrowRight");
    await wait(1100);
    const card = q(".fmap-card");
    const p = pin.getBoundingClientRect(), c = card?.hasAttribute("data-visible") ? card.getBoundingClientRect() : p;
    zoom({ x: (Math.min(p.left, c.left) + Math.max(p.right, c.right)) / 2, y: (Math.min(p.top, c.top) + Math.max(p.bottom, c.bottom)) / 2 }, 1.45);
    await wait(2600);
    zoom(null);
    await wait(1300);
    key("Escape"); await wait(700);
    goHome(); await wait(1500);
    key("Escape"); await wait(600);
    await map.current?.close();
    await wait(2400);
  });
  return (
    <Tile href={href} style={style} ref={el} title="Map" meta="A walking map that unfolds like cloth; drop the pin on a place" className={`bento-map ${className ?? `${WIDE} ${TALL}`}`}>
      <div className="demo-map">
        <div ref={stage} className="mp-stage bento-mp">
          <FoldMap
            ref={map}
            onOpenChange={open => stage.current?.toggleAttribute("data-open", open)}
            onReady={() => stage.current?.setAttribute("data-ready", "")}
          />
        </div>
      </div>
    </Tile>
  );
}

/**
 * The slider is driven the way a hand would: it's held (the drop of goo
 * rises with the number) and stepped toward the next level one value at a
 * time, then let go. Uses the slider's own keys, so nothing is faked. Every
 * other move, the camera comes in closer on the slider.
 */
const LEVELS = [78, 32, 64, 18, 88, 46];
function Goo({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const v = React.useRef(46);
  const k = React.useRef(0);
  usePlay(el, async ({ wait, zoom, q }) => {
    const handle = q(".fui-gs__handle"), track = q(".fui-gs__track");
    if (!handle || !track) return wait(500);
    const i = k.current++, to = LEVELS[i % LEVELS.length], close = i % 2 === 1;
    if (close) { const r = track.getBoundingClientRect(); zoom({ x: r.left + r.width / 2, y: r.top - 16 }, 1.45); await wait(1000); }
    while (v.current !== to) {
      handle.dispatchEvent(new KeyboardEvent("keydown", { key: v.current < to ? "ArrowRight" : "ArrowLeft", bubbles: true }));
      await wait(24);
    }
    await wait(close ? 1500 : 1000);
    if (close) { zoom(null); await wait(1300); }
  });
  return (
    <Tile href={href} style={style} ref={el} title="Goo Slider" meta="Hold it and the value rises out as a drop" className={className ?? WIDE}>
      <div className="w-[min(420px,100%)] pt-10"><GooSlider label="Volume" defaultValue={46} onValueChange={x => { v.current = x; }} /></div>
    </Tile>
  );
}

const SPEAKERS = [{ name: "Mira Chen", short: "Mira" }, { name: "Jon Park", short: "Jon" }, { name: "Ada Lee", short: "Ada" }];
function Speakers({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const [who, setWho] = React.useState(0);
  useLoop(el, 2600, () => setWho(w => (w + 1) % SPEAKERS.length));
  return (
    <Tile href={href} style={style} className={className} ref={el} title="Avatar" meta="Weaves, status, and who's speaking">
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-6">
          {SPEAKERS.map((s, i) => (
            <div key={s.name} className="flex flex-col items-center gap-2">
              <AvatarSpeaker speaking={who === i}><Avatar size="lg" name={s.name} weave /></AvatarSpeaker>
              <span className={`text-[13px] transition-colors ${who === i ? "text-[var(--fabric-text)]" : "text-[var(--fabric-text-dim)]"}`}>{s.short}</span>
            </div>
          ))}
        </div>
      </div>
    </Tile>
  );
}

/** The volume bar from the Goo Slider page: the level moves, and the liquid's front reaches ahead of it (closer, every other time). */
const VOLUMES = [82, 30, 64, 12, 92, 48];
function Liquid({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const [v, setV] = React.useState(48);
  const k = React.useRef(0);
  usePlay(el, async ({ wait, zoom, q }) => {
    const i = k.current++, to = VOLUMES[i % VOLUMES.length], close = i % 2 === 1;
    const bar = q(".fui-goo-liquid");
    if (close && bar) { const r = bar.getBoundingClientRect(); zoom({ x: r.left + (r.width * to) / 100, y: r.top + r.height / 2 }, 1.8); await wait(1000); }
    setV(to);
    await wait(close ? 1700 : 1800);
    if (close) { zoom(null); await wait(1300); }
  });
  return (
    <Tile href={href} style={style} className={className} ref={el} title="Goo Liquid" meta="The level flows to where you point">
      <div className="w-[min(240px,100%)]"><GooLiquid value={v} onValueChange={setV} label="Volume" /></div>
    </Tile>
  );
}

/**
 * The file list from the Hold to delete page: two files are deleted, one
 * after the other, then they come back. Each is held (with the button's own
 * keys) and the camera comes in on the cloth as it's drawn across and
 * gathers the row up. A hold only starts once the list is still (the last
 * row closed up), and before the camera moves: the cloth measures the row as
 * it starts, and must see it at rest, where it'll stay.
 */
function Files({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const list = React.useRef<HoldToDeleteHandle>(null);
  usePlay(el, async ({ wait, zoom, q, undo }) => {
    const still = async () => {
      for (let i = 0; i < 120 && q(".hd-row[data-gone], .hd-row[data-closing], .hd-row[data-taking], .hd-row[data-back]"); i++) await wait(100);
    };
    for (let n = 0; n < 2; n++) {
      await still();
      await wait(700);
      const btn = q(".hd-row:not([data-gone]):not([data-closing]):not([data-taking]) .hd-hold");
      if (!btn) break;
      const row = btn.closest(".hd-row");
      btn.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
      undo(() => btn.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true })));
      await wait(120);
      zoom(row, 1.4);
      await wait(1230);
      btn.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
      await wait(1700);
      letGo(el.current);
      zoom(null);
      await wait(1300);
      letGo(el.current);
    }
    await still();
    await wait(600);
    list.current?.restore();                       // both back, one after the other
    await wait(2600);
  });
  return (
    <Tile href={href} style={style} ref={el} title="Hold to delete" meta="Hold, and cloth gathers the row up" className={className ?? WIDE}>
      <HoldToDelete ref={list} items={FILES.slice(0, 3)} />
    </Tile>
  );
}

/**
 * The gradient, filling the tile: a little show of it, a step every few seconds: thermal and
 * then silk, each turning from smooth to the library's dots and through a few colours (they
 * blend). The caption's ink follows what's under it: dark on the warm base of the heat, white
 * where the base is deep (on silk, the theme's own text, as silk is drawn on white in light).
 */
type Look = { variant: "thermal" | "silk"; colour?: GradientColorName; dots: boolean; ink: "dark" | "light" | "theme" };
const LOOKS: Look[] = [
  { variant: "thermal", dots: false, ink: "dark" },
  { variant: "thermal", dots: true, ink: "dark" },
  { variant: "thermal", colour: "violet", dots: true, ink: "dark" },
  { variant: "thermal", colour: "violet", dots: false, ink: "dark" },
  { variant: "thermal", colour: "mint", dots: false, ink: "light" },
  { variant: "silk", dots: false, ink: "theme" },
  { variant: "silk", dots: true, ink: "theme" },
  { variant: "silk", colour: "rose", dots: true, ink: "theme" },
  { variant: "silk", colour: "ember", dots: false, ink: "theme" },
];
function Heat({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const [i, setI] = React.useState(0);
  const [near, setNear] = React.useState(false);
  useLoop(el, 3200, () => setI(x => (x + 1) % LOOKS.length));
  // mounted once, as it first comes near, and kept (it pauses itself off screen): the browser keeps
  // only so many drawing contexts and drops the oldest, so one made afresh on every pass would
  // knock out the map's cloth
  React.useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "200px 0px" });
    io.observe(el.current!);
    return () => io.disconnect();
  }, []);
  const look = LOOKS[i];
  return (
    <Tile href={href} style={style}
      ref={el}
      title="Gradient"
      meta="Colour that flows, smooth or in dots"
      className={`bento-grad bento-grad--${look.ink} ${className ?? ""}`}
      back={near && <Gradient variant={look.variant} colors={look.colour && GRADIENT_COLORS[look.colour]} dither={look.dots ? 1 : 0} interactive={false} />}
    >
      {null}
    </Tile>
  );
}

/** The three orbs side by side, all thinking: Moon's eclipse, Ripple's creases, Drape lifting and settling. */
const ORBS = [{ name: "Moon", Orb: Moon }, { name: "Ripple", Orb: Ripple }, { name: "Drape", Orb: Drape }];
function Orbs({ href, className, style }: Place = {}) {
  return (
    <Tile href={href} style={style} title="Orbs" meta="An assistant thinking, in 1-bit dots" className={`bento-orbs-tile ${className ?? WIDE}`}>
      <div className="bento-orbs">
        {ORBS.map(({ name, Orb }) => (
          <div key={name} className="flex flex-col items-center gap-3">
            <Orb state="thinking" size={112} />
            <span className="text-[13px] text-[var(--fabric-text-dim)]">{name}</span>
          </div>
        ))}
      </div>
    </Tile>
  );
}

/**
 * The talk timeline from the Scrubber page, run by a cursor: it drifts in from
 * below, onto the rail (the ticks swell under it, the chapter's card drops in
 * as cloth and slides along with it), glides between a few moments, resting
 * on each, and drifts away. The rail is driven by its own pointer events,
 * frame by frame along the cursor's path; no camera, so the cloth always
 * measures true.
 */
const STOPS = [0.14, 0.38, 0.6, 0.84];
const CURSOR = "M9.80282 4.62973L15.8364 6.99069C19.3164 8.35243 21.0564 9.03329 20.9987 10.1133C20.941 11.1934 19.1251 11.6886 15.4933 12.6791C14.412 12.974 13.8713 13.1215 13.4964 13.4963C13.1215 13.8712 12.9741 14.4119 12.6791 15.4933C11.6887 19.125 11.1934 20.9409 10.1134 20.9986C9.03335 21.0563 8.35249 19.3163 6.99075 15.8363L4.62979 9.80276C3.20411 6.15934 2.49127 4.33764 3.41448 3.41442C4.3377 2.49121 6.15941 3.20405 9.80282 4.62973Z";
const ease = (e: number) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2);
function Scrub({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  usePlay(el, async ({ wait, q, undo }) => {
    const box = q(".demo-scrub"), rail = q(".scrub__rail"), cur = q(".bento-cursor");
    if (!box || !rail || !cur) return wait(500);
    const b = box.getBoundingClientRect(), r = rail.getBoundingClientRect();
    const railX = (f: number) => r.left - b.left + r.width * f, railY = r.top - b.top + r.height * 0.62;
    let x = b.width * 0.62, y = b.height + 30, on = false;
    const place = () => {
      cur.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      // on the rail (or just come off it): the rail hears it as a pointer
      const over = y >= r.top - b.top - 6 && y <= r.bottom - b.top + 6;
      const ev = (type: string, bubbles = true) => rail.dispatchEvent(new PointerEvent(type, { clientX: b.left + x, clientY: b.top + y, pointerType: "mouse", bubbles }));
      if (over && !on) { on = true; ev("pointerenter", false); }
      if (over) ev("pointermove");
      else if (on) { on = false; ev("pointerleave", false); }
    };
    const leave = () => { if (on) { on = false; rail.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })); } cur.removeAttribute("data-on"); };
    undo(leave);
    // a glide from where it is to (tx, ty), eased at both ends, a frame at a time
    const glide = async (tx: number, ty: number, ms: number) => {
      const fx = x, fy = y, t0 = performance.now();
      for (;;) {
        const e = Math.min(1, (performance.now() - t0) / ms), k = ease(e);
        x = fx + (tx - fx) * k; y = fy + (ty - fy) * k;
        place();
        if (e >= 1) return;
        await wait(16);
      }
    };
    place();
    await wait(700);
    cur.setAttribute("data-on", "");
    await wait(300);
    await glide(railX(STOPS[0]), railY, 1700);           // in from below, onto the rail
    await wait(1400);
    for (const f of STOPS.slice(1)) {                    // along it, resting on each moment
      await glide(railX(f), railY, 1500);
      await wait(1400);
    }
    await glide(x + 40, b.height + 30, 1500);            // and away
    leave();
    await wait(1800);
  });
  return (
    <Tile href={href} style={style} ref={el} title="Scrubber" meta="Run along the rail; each moment's card follows as cloth" className={`bento-scrub ${className ?? WIDE}`}>
      <div className="demo-scrub demo-scrub--h">
        <Scrubber items={TALK} value={0} orientation="horizontal" label="Jump to a chapter" />
        <svg className="bento-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d={CURSOR} /></svg>
      </div>
    </Tile>
  );
}

/**
 * The Message field from the Textarea page, as in the video: the camera
 * moves in on the grip, it's taken hold of (its dots pinch together) and
 * pulled down, the camera eases back out, and the box is pushed back up.
 */
function Comment({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  usePlay(el, async ({ wait, zoom, q, undo }) => {
    await wait(1200);
    const grip = q(".textarea__grip");
    if (!grip) return;
    const g = grip.getBoundingClientRect(), x = g.left + g.width / 2, y0 = g.top + g.height / 2;
    let last = y0;
    const ptr = (type: string, y: number, buttons = 1) => { last = y; grip.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, pointerType: "mouse", button: 0, buttons })); };   // not bubbling: an open menu would take it as a click outside
    const drag = async (from: number, to: number, ms: number) => {
      const n = Math.round(ms / 20);
      for (let i = 1; i <= n; i++) { const t = i / n, e = t * t * (3 - 2 * t); ptr("pointermove", from + (to - from) * e); await wait(20); }
    };
    undo(() => ptr("pointerup", last, 0));
    // taken hold of at rest (so it measures true), then the camera comes in close on it
    ptr("pointerdown", y0);
    zoom(grip, 1.7);
    await wait(1400);
    await drag(y0, y0 + 56, 900);
    await wait(500);
    ptr("pointerup", y0 + 56, 0);
    await wait(700);
    zoom(null);
    await wait(1400);
    // the whole field: pushed back up to where it was
    const g2 = grip.getBoundingClientRect(), y1 = g2.top + g2.height / 2;
    ptr("pointerdown", y1);
    await drag(y1, y1 - 56, 900);
    ptr("pointerup", y1 - 56, 0);
    await wait(1800);
  });
  return (
    <Tile href={href} style={style} ref={el} title="Textarea" meta="A grip that pinches, and a box that stretches" className={className ?? WIDE}>
      <div className="demo-textarea in-screen">
        <Field>
          <FieldLabel>Message</FieldLabel>
          <Textarea placeholder="Write a note to the team…" />
          <FieldHint>Markdown works here.</FieldHint>
        </Field>
      </div>
    </Tile>
  );
}

/** The one-file form from the Dropzone page: a PDF lands, the camera follows its pixel-dot upload bar, then it's cleared. */
function Upload({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const zone = React.useRef<DropzoneHandle>(null);
  const [has, setHas] = React.useState(false);
  usePlay(el, async ({ wait, zoom, q, undo }) => {
    zone.current?.clear();                         // starting over: an empty form
    undo(() => zone.current?.clear());
    await wait(1200);
    zone.current?.drop([{ name: "Acme Studio contract.pdf", size: 4.2 * MB }]);
    await wait(700);
    const bar = q(".up-line");
    if (bar) zoom(bar, 1.5);
    await wait(2600);
    zoom(null);
    await wait(1800);
    zone.current?.clear();
    await wait(1200);
  });
  return (
    <Tile href={href} style={style} ref={el} title="Dropzone" meta="Drop a file; it uploads on a dotted bar" className={className ?? WIDE}>
      <div className="fui demo-dropzone">
        <div className="dzp-card">
          <div className="dzp-head">
            <h2 className="dzp-title">Send for signature</h2>
            <p className="dzp-sub">Attach the contract and we&apos;ll send it to Acme Studio.</p>
          </div>
          <div className="dzp-field" data-has={has ? "" : undefined}>
            <Dropzone
              ref={zone}
              compact
              label="Attach the contract, a PDF: drop it here, or press Enter to browse"
              icon={<Svg d={CLIP} />}
              title={<>Drop a PDF or <u>browse</u></>}
              hint="One file, up to 10 MB"
              upload={fakeUpload}
              maxSize={10 * MB}
              accept={[".pdf"]}
              single
              handoff={260}
              settle={0.9}
              onCountChange={c => setHas(c > 0)}
            />
          </div>
        </div>
      </div>
    </Tile>
  );
}

function Ring({ href, className, style }: Place = {}) {
  const el = React.useRef<HTMLElement>(null);
  const [v, setV] = React.useState(12);
  useLoop(el, 420, () => setV(x => (x >= 100 ? (x >= 130 ? 0 : x + 6) : Math.min(100, x + 4 + Math.round(Math.random() * 9)))));
  const shown = Math.min(100, v);
  return (
    <Tile href={href} style={style} className={className} ref={el} title="Progress" meta="Bars, rings and steps, dithered">
      <ProgressRing aria-label="Syncing" value={shown} size={144} state={shown >= 100 ? "done" : undefined}>
        <span className="text-[26px] font-medium tabular-nums text-[var(--fabric-text)]">{shown}%</span>
      </ProgressRing>
    </Tile>
  );
}

/** The component showcase: a bento of live components, each playing (and zooming in on its detail) on its own. */
export function Bento() {
  // This page has more cloth canvases than the browser keeps drawing contexts for, so it drops the
  // oldest; a dropped canvas would show white with a sad face. Hide any that's dropped (its component
  // still works, just without the cloth while it moves) rather than show that.
  React.useEffect(() => {
    const lost = (e: Event) => {
      const cv = e.target as HTMLCanvasElement;
      if (cv.closest(".fui")) cv.style.visibility = "hidden";
    };
    document.addEventListener("webglcontextlost", lost, true);
    return () => document.removeEventListener("webglcontextlost", lost, true);
  }, []);
  return (
    <section aria-labelledby="bento-title" className="mx-auto max-w-[1400px] px-6 pb-28 pt-16">
      {/* for screen readers and the page's outline (tiles are h3s under it) */}
      <h2 id="bento-title" className="sr-only">Components</h2>
      {/* 4 across: Map (2×2) | Goo Slider (2) / Goo Liquid · Gradient; Orbs (2) | Textarea (2) / Scrubber (2) | Avatar · Progress; Hold to delete (2) | Dropzone (2) */}
      <div className="bento-grid grid auto-rows-[380px] grid-cols-4 gap-3 max-lg:grid-cols-2 max-md:grid-cols-1">
        <Map />
        <Goo />
        <Liquid />
        <Heat />
        <Orbs />
        <Comment />
        <Scrub />
        <Speakers />
        <Ring />
        <Files />
        <Upload />
      </div>
      <div data-reveal="up" className="mt-10 flex justify-center">
        <Link href="/docs" className="fui-btn fui-btn--ghost fui-btn--sm">See all components</Link>
      </div>
    </section>
  );
}

/** One orb on its own, thinking. */
const ORB_META: Record<string, string> = {
  Moon: "An eclipse slides across a moon of dots",
  Ripple: "Creases chase across a ball of dots",
  Drape: "A cloth of dots lifts and settles",
};
function OneOrb({ name, href, className, style }: Place & { name: "Moon" | "Ripple" | "Drape" }) {
  const Orb = ORBS.find(o => o.name === name)!.Orb;
  return (
    <Tile href={href} style={style} title={name} meta={ORB_META[name]} className={className}>
      <Orb state="thinking" size={132} />
    </Tile>
  );
}

/** The recovery phrase from the Secret Reveal page: the knit veil is pulled off and drawn back over, on its own. */
function Secret({ href, className, style }: Place) {
  const el = React.useRef<HTMLElement>(null);
  const [open, setOpen] = React.useState(false);
  useLoop(el, 3200, () => setOpen(o => !o));
  return (
    <Tile ref={el} href={href} style={style} title="Secret Reveal" meta="A knit veil over what's secret" className={className}>
      <div className="w-[min(340px,100%)] rounded-[var(--fabric-radius)] bg-[var(--fabric-card)] px-4 pb-4 pt-4 shadow-[var(--fabric-edge)]">
        <p className="m-0 mb-3 text-[14px] font-medium text-[var(--fabric-text)]">Recovery phrase</p>
        <SecretReveal revealed={open} onRevealedChange={setOpen} label="Reveal recovery phrase">
          <div className="grid grid-cols-3 gap-2">
            {WORDS.slice(0, 9).map((w, i) => (
              <div key={w} className="flex h-[32px] items-center gap-2 rounded-[calc(32px*var(--fabric-roundness))] bg-[var(--fabric-surface)] px-2.5 text-[13px] text-[var(--fabric-text)] shadow-[var(--fabric-edge)]">
                <span className="w-3 text-right text-[11.5px] tabular-nums text-[var(--fabric-text-faint)]">{i + 1}</span>
                <span data-veil-cell>{w}</span>
              </div>
            ))}
          </div>
        </SecretReveal>
      </div>
    </Tile>
  );
}

/**
 * Highlights: the components that show off fabric, dither and goo, each playing on its own in a
 * bento whose tiles take the size their component needs (one or two columns wide, as tall as it
 * wants). A tile opens its component's page.
 */
// h: height in three columns; h2 (and full2: across both) in two, where one-column tiles pair up side by side
const HL: { key: string; w: 1 | 2; h: number; h2?: number; full2?: boolean; render: (p: Place) => React.ReactNode }[] = [
  // (heights chosen so each block closes flush: Map beside Moon over Ripple; Goo Slider over Hold to delete
  // beside Gradient over Drape; Scrubber over Textarea beside Secret Reveal over Avatar; Dropzone beside Progress)
  { key: "map", w: 2, h: 572, render: p => <Map {...p} /> },
  { key: "moon", w: 1, h: 280, render: p => <OneOrb name="Moon" {...p} /> },
  { key: "ripple", w: 1, h: 280, render: p => <OneOrb name="Ripple" {...p} /> },
  { key: "goo-slider", w: 2, h: 300, render: p => <Goo {...p} /> },
  { key: "gradient", w: 1, h: 380, h2: 420, render: p => <Heat {...p} /> },
  { key: "hold-to-delete", w: 2, h: 360, render: p => <Files {...p} /> },
  { key: "drape", w: 1, h: 280, h2: 420, render: p => <OneOrb name="Drape" {...p} /> },
  { key: "scrubber", w: 2, h: 400, render: p => <Scrub {...p} /> },
  { key: "secret-reveal", w: 1, h: 400, h2: 400, render: p => <Secret {...p} /> },
  { key: "textarea", w: 2, h: 340, render: p => <Comment {...p} /> },
  { key: "avatar", w: 1, h: 340, h2: 400, render: p => <Speakers {...p} /> },
  { key: "dropzone", w: 2, h: 420, render: p => <Upload {...p} /> },
  { key: "progress", w: 1, h: 420, h2: 340, full2: true, render: p => <Ring {...p} /> },
];
export function Highlights() {
  // more cloth canvases than the browser keeps contexts for: hide one it drops (see Bento)
  React.useEffect(() => {
    const lost = (e: Event) => {
      const cv = e.target as HTMLCanvasElement;
      if (cv.closest(".fui")) cv.style.visibility = "hidden";
    };
    document.addEventListener("webglcontextlost", lost, true);
    return () => document.removeEventListener("webglcontextlost", lost, true);
  }, []);
  return (
    <div className="hl-grid">
      {HL.map(t => (
        <React.Fragment key={t.key}>
          {t.render({
            href: `/docs/${t.key}`,
            className: `${t.w === 2 ? "hl-wide" : ""} ${t.full2 ? "hl-full2" : ""}`,
            style: { "--h3": `${t.h}px`, "--r3": `span ${(t.h + 12) / 2}`, "--h2": `${t.h2 ?? t.h}px`, "--r2": `span ${((t.h2 ?? t.h) + 12) / 2}` } as React.CSSProperties,
          })}
        </React.Fragment>
      ))}
    </div>
  );
}
