"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/fabricui/button";
import { GooSlider } from "@/components/fabricui/goo-slider";
import { GooLiquid } from "@/components/fabricui/goo-liquid";
import { HoldToDelete, type HoldToDeleteHandle } from "@/components/fabricui/hold-to-delete";
import { Avatar, AvatarSpeaker } from "@/components/fabricui/avatar";
import { ProgressRing } from "@/components/fabricui/progress";
import { BadgeCount } from "@/components/fabricui/badge";
import { FoldMap, type FoldMapHandle } from "@/components/fabricui/map";
import { ClothDrop } from "@/lib/fabricui/cloth-drop";
import { Dropzone, type DropzoneHandle } from "@/components/fabricui/dropzone";
import { DropdownMenu } from "@/components/fabricui/dropdown";
import { Field, FieldLabel, FieldHint } from "@/components/fabricui/input";
import { Textarea } from "@/components/fabricui/textarea";
import { FILES } from "@/demos/hold-to-delete-demo";
import { MB, fakeUpload, CLIP, Svg } from "@/demos/dropzone-demo";
import { ITEMS } from "@/demos/dropdown-demo";
import "@/demos/map-demo.css";
import "@/demos/dropzone-demo.css";
import "@/demos/dropdown-demo.css";
import "@/demos/textarea-demo.css";
import "./landing.css";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs `step` every `ms` while the tile is on screen (and never with reduced
 * motion), so the bento plays itself without costing anything off screen.
 */
function useLoop(ref: React.RefObject<HTMLElement | null>, ms: number, step: () => void) {
  const fn = React.useRef(step);
  React.useEffect(() => { fn.current = step; });
  React.useEffect(() => {
    if (reduced()) return;
    let t: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(t);
      if (e.isIntersecting) t = setInterval(() => fn.current(), ms);
    }, { threshold: 0.35 });
    io.observe(ref.current!);
    return () => { clearInterval(t); io.disconnect(); };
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
        try { while (me === run) { undos = []; await fn.current({ wait, zoom, q, undo }); } }
        catch { /* stopped */ }
      })();
    };
    const stop = () => {
      run++;
      timers.forEach(clearTimeout); timers.clear();
      for (const f of undos.splice(0)) { try { f(); } catch { /* already let go */ } }
      cam.style.transition = "none"; cam.style.transform = ""; void cam.offsetWidth; cam.style.transition = "";
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen) { seen = true; start(); }
      else if (!e.isIntersecting && seen) { seen = false; stop(); }
    }, { threshold: 0.35 });
    io.observe(tile);
    // a new size: stop, let go, and start again from the top once it settles
    let again: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      if (!sized) { sized = true; return; }
      if (!seen) return;
      stop();
      clearTimeout(again);
      again = setTimeout(() => { if (seen) start(); }, 400);
    });
    ro.observe(tile);
    return () => { io.disconnect(); ro.disconnect(); clearTimeout(again); stop(); };
  }, [ref]);
}

/** Lets go of focus a show moved (a menu opening, an Undo after a delete): the visitor didn't ask for it. */
function letGo(tile: HTMLElement | null) {
  const a = document.activeElement;
  if (tile && a instanceof HTMLElement && tile.contains(a)) a.blur();
}

/**
 * One tile: the live component in the middle, under a camera that can push in,
 * and its name and what it does under it. A showcase, like a product video:
 * the component plays itself and isn't for clicking (it's inert).
 */
const Tile = React.forwardRef<HTMLElement, { title?: string; meta?: string; className?: string; children: React.ReactNode }>(
  function Tile({ title, meta, className = "", children }, ref) {
    return (
      <article ref={ref} data-reveal="tile" className={`bento-tile fui ${className}`}>
        <div className="bento-stage"><div className="bento-zoom" inert>{children}</div></div>
        {title && (
          <div className="bento-cap">
            <h3>{title}</h3>
            {meta && <p>{meta}</p>}
          </div>
        )}
      </article>
    );
  },
);

const WIDE = "col-span-2 max-md:col-span-1";
const TALL = "row-span-2 max-md:row-span-1";

/**
 * The folded map: it unfolds a fold at a time; its corner gets a light tug
 * (the map's own grab: a small lift and ripple); then the pin hops to Dolores
 * Park (the map's own keys), its card popping out as cloth, and the camera
 * comes in on it; it hops back, and the map folds up. (Anything made of cloth
 * starts at rest: it measures the page as it starts; the camera only moves
 * once it's under way.)
 */
function Map() {
  const el = React.useRef<HTMLElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const map = React.useRef<FoldMapHandle>(null);
  usePlay(el, async ({ wait, zoom, q, undo }) => {
    await wait(1400);
    await map.current?.open();
    const root = q(".fmap");
    if (!root) return;
    for (let i = 0; i < 40 && !root.hasAttribute("data-open"); i++) await wait(100);   // lying flat, ready to hold
    await wait(800);
    const r0 = root.getBoundingClientRect();
    const at = (mx: number, my: number) => ({ x: r0.left + (mx / 600) * r0.width, y: r0.top + (my / 400) * r0.height });   // a point on the sheet (600 × 400)
    // a light tug on the lower right corner, seen whole (no camera): the cloth lifts a touch, ripples, eases flat
    const ev = (fx: number, fy: number, buttons = 1) => ({ clientX: r0.left + r0.width * fx, clientY: r0.top + r0.height * fy, pointerId: 1, pointerType: "mouse", button: 0, buttons });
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
    // the pin hops to Dolores Park, its card popping out as cloth (at rest: the card's cloth measures
    //    the page as it starts); once it has settled the camera comes in on pin and card; out again,
    //    the card folds away and the pin hops back
    const pin = q(".fmap__drop");
    if (pin) {
      const key = (k: string) => pin.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
      undo(() => key("Escape"));
      key("ArrowRight");
      await wait(1100);
      zoom(at(330, 190), 1.45);
      await wait(2600);
      zoom(null);
      await wait(1300);
      key("Escape"); await wait(700);
      key("ArrowLeft"); await wait(1500);
      key("Escape"); await wait(600);
    }
    await map.current?.close();
    await wait(2400);
  });
  return (
    <Tile ref={el} title="Map" meta="A walking map that unfolds like cloth; drop the pin on a place" className={`bento-map ${WIDE} ${TALL}`}>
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
function Goo() {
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
    <Tile ref={el} title="Goo Slider" meta="Hold it and the value rises out as a drop" className={WIDE}>
      <div className="w-[min(420px,100%)] pt-10"><GooSlider label="Volume" defaultValue={46} onValueChange={x => { v.current = x; }} /></div>
    </Tile>
  );
}

const SPEAKERS = [{ name: "Mira Chen", short: "Mira" }, { name: "Jon Park", short: "Jon" }, { name: "Ada Lee", short: "Ada" }];
function Speakers() {
  const el = React.useRef<HTMLElement>(null);
  const [who, setWho] = React.useState(0);
  useLoop(el, 2600, () => setWho(w => (w + 1) % SPEAKERS.length));
  return (
    <Tile ref={el} title="Avatar" meta="Weaves, status, and who's speaking">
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
function Liquid() {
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
    <Tile ref={el} title="Goo Liquid" meta="The level flows to where you point">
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
function Files() {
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
    <Tile ref={el} title="Hold to delete" meta="Hold, and cloth gathers the row up" className={WIDE}>
      <HoldToDelete ref={list} items={FILES.slice(0, 3)} />
    </Tile>
  );
}

const BELL = ["M15.5 18C15.5 19.933 13.933 21.5 12 21.5C10.067 21.5 8.5 19.933 8.5 18", "M19.2311 18H4.76887C3.79195 18 3 17.208 3 16.2311C3 15.762 3.18636 15.3121 3.51809 14.9803L4.12132 14.3771C4.68393 13.8145 5 13.0514 5 12.2558V9.5C5 5.63401 8.13401 2.5 12 2.5C15.866 2.5 19 5.634 19 9.5V12.2558C19 13.0514 19.3161 13.8145 19.8787 14.3771L20.4819 14.9803C20.8136 15.3121 21 15.762 21 16.2311C21 17.208 20.208 18 19.2311 18Z"];
/** The bell: the count rolls up; partway the camera leans in on the bell as the number rolls over. */
function Counts() {
  const el = React.useRef<HTMLElement>(null);
  const [n, setN] = React.useState(3);
  const bump = () => setN(x => (x >= 12 ? (x >= 14 ? 3 : x === 12 ? 13 : 14) : x + 1));
  usePlay(el, async ({ wait, zoom, q }) => {
    for (let i = 0; i < 4; i++) { await wait(950); bump(); }
    const bell = q(".badge-anchor");
    if (bell) zoom(bell, 1.8);
    await wait(1000);
    for (let i = 0; i < 3; i++) { bump(); await wait(950); }
    zoom(null);
    await wait(1200);
  });
  const count = n > 12 ? 0 : n;   // after 12: cleared for a beat, then back from 3
  return (
    <Tile ref={el} title="Badge" meta="Counts that roll in and out" className="bento-bell">
      <BadgeCount count={count}>
        <Button variant="soft" size="lg" className="bento-bell__btn" aria-label={`Notifications, ${count} unread`}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{BELL.map(d => <path key={d} d={d} />)}</svg>
        </Button>
      </BadgeCount>
    </Tile>
  );
}

/**
 * The workspace menu from the Dropdown page, given room for its submenu: it
 * drops open as cloth (the camera on its hem as it falls), the highlight
 * walks down the items (the menu's own keys), Share opens its submenu, the
 * camera leans in on that, and it all folds away.
 */
function Menu() {
  const el = React.useRef<HTMLElement>(null);
  usePlay(el, async ({ wait, zoom, q, undo }) => {
    const trigger = q(".dd__trigger"), menu = q(".dd__menu");
    if (!trigger || !menu) return wait(500);
    const shut = () => { if (trigger.getAttribute("aria-expanded") === "true") trigger.click(); };
    shut();                                        // starting over (after a resize, say): closed first
    undo(shut);
    await wait(1000);
    const key = (target: Element | null, k: string) => target?.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
    // it drops open (at rest: the cloth measures the menu as it starts); a beat later the camera is close on the hem as it falls
    const t0 = trigger.getBoundingClientRect();
    trigger.click();
    await wait(120);
    zoom({ x: t0.left + t0.width / 2, y: t0.top + 330 }, 1.6);
    await wait(1600);
    zoom(null);
    await wait(1300);
    for (let i = 0; i < 3; i++) { key(menu, "ArrowDown"); await wait(520); }   // Settings, Invite members, Share
    // Share's submenu: if the tile has room for it beside the menu (on a phone it hasn't), the camera first
    // slides right so the pair is centred (a slide, not a zoom: the cloth still measures true), then the
    // submenu drops out
    const dd = q(".dd"), subBox = q(".dd__sub"), stageBox = q(".bento-stage")?.getBoundingClientRect();
    const roomy = !!dd && !!subBox && !!stageBox && dd.offsetWidth + 6 + subBox.offsetWidth <= stageBox.width - 24;
    const pair = () => { const d = dd!.getBoundingClientRect(); return { x: d.left + (d.width + 6 + subBox!.offsetWidth) / 2, y: stageBox!.top + stageBox!.height / 2 }; };
    if (roomy) {
      zoom(pair(), 1);
      await wait(1300);
      key(menu, "ArrowRight");
      await wait(1000);
      // settled: the camera leans in on the submenu while the highlight walks it, never closer than keeps it in frame
      const b = subBox!.getBoundingClientRect();
      zoom({ x: b.left + b.width / 2, y: b.top + b.height / 2 }, Math.min(1.35, (stageBox!.width - 48) / b.width, (stageBox!.height - 48) / b.height));
      await wait(900);
      const sub = q(".dd__sub .dd__menu");
      for (let i = 0; i < 2; i++) { key(sub, "ArrowDown"); await wait(560); }
      await wait(500);
      zoom(pair(), 1);                                                          // back out to the pair
      await wait(1300);
      key(sub, "ArrowLeft");                                                    // the submenu folds away
      await wait(700);
      zoom(null);                                                               // and the camera slides back to the menu
      await wait(1300);
    } else { await wait(1200); }
    shut();
    await wait(300);
    letGo(el.current);
    await wait(1600);
  });
  return (
    <Tile ref={el} title="Dropdown menu" meta="Drops open as cloth, submenus and all" className={`${WIDE} ${TALL} bento-dd`}>
      <div className="demo-dropdown frame__slot">
        <DropdownMenu
          id="bento-workspace"
          label="Acme Studio"
          subLabel="Share"
          items={ITEMS}
          trigger={<><span className="dd__avatar">A</span><span>Acme Studio</span></>}
        />
      </div>
    </Tile>
  );
}

/**
 * The Message field from the Textarea page, as in the video: the camera
 * moves in on the grip, it's taken hold of (its dots pinch together) and
 * pulled down, the camera eases back out, and the box is pushed back up.
 */
function Comment() {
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
    <Tile ref={el} title="Textarea" meta="A grip that pinches, and a box that stretches" className={WIDE}>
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
function Upload() {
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
    <Tile ref={el} title="Dropzone" meta="Drop a file; it uploads on a dotted bar" className={WIDE}>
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

function Ring() {
  const el = React.useRef<HTMLElement>(null);
  const [v, setV] = React.useState(12);
  useLoop(el, 420, () => setV(x => (x >= 100 ? (x >= 130 ? 0 : x + 6) : Math.min(100, x + 4 + Math.round(Math.random() * 9)))));
  const shown = Math.min(100, v);
  return (
    <Tile ref={el} title="Progress" meta="Bars, rings and steps, dithered">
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
    <section aria-label="Components" className="mx-auto max-w-[1400px] px-6 pb-28 pt-16">
      {/* 4 across: Map (2×2) | Goo Slider (2) / Goo Liquid · Badge; Menu (2×2) | Textarea (2) / Avatar · Progress; Hold to delete (2) | Dropzone (2) */}
      <div className="bento-grid grid auto-rows-[380px] grid-cols-4 gap-3 max-lg:grid-cols-2 max-md:grid-cols-1">
        <Map />
        <Goo />
        <Liquid />
        <Counts />
        <Menu />
        <Comment />
        <Speakers />
        <Ring />
        <Files />
        <Upload />
      </div>
      <div data-reveal="up" className="mt-10 flex justify-center">
        <Link href="/docs/button" className="fui-btn fui-btn--ghost fui-btn--sm">See all components</Link>
      </div>
    </section>
  );
}
