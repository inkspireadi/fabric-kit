"use client";

import * as React from "react";
import { mount } from "@/lib/fabricui/mount";
import { FoldMap as FoldMapEngine } from "@/lib/fabricui/map-engine";
import "./map.css";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/** A place on the map, in the sheet's own px (600 × 400, 26 px per km, north up). */
export type MapPlace = {
  id: string;
  name: string;
  /** What it is, on its card ("Park", "Summit, 282 m"). */
  kind: string;
  x: number;
  y: number;
  /** A line or two for its card. */
  note: string;
  /** Put the name on the left of its dot. */
  side?: "left";
  /** Drawn as a ring (a lake). */
  water?: boolean;
};

export type FoldMapHandle = {
  /** Unfold it. */
  open: () => Promise<void>;
  /** Fold it back up. */
  close: () => Promise<void>;
  readonly isOpen: boolean;
};

export type FoldMapProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "title"> & {
  /** The places, each with a dot, a name and a card. The first is home: where the pin starts and distances are from. */
  places?: MapPlace[];
  /** The walk: place ids in order, drawn as a dashed line through them. */
  trail?: string[];
  /** The map's name, printed on it and on its cover. */
  title?: string;
  /** Open (controlled). Leave out and it opens when the packet is clicked, folds when you call close(). */
  open?: boolean;
  /** Called as it starts to unfold (true) or fold up (false). */
  onOpenChange?: (open: boolean) => void;
  /** Called once it lies folded, ready to be opened. */
  onReady?: () => void;
};

/**
 * Fold map: a map of San Francisco printed on one soft sheet of cloth, folded
 * like a walking map. Click the packet and it opens a fold at a time; take
 * hold of the open sheet and it follows your hand. The pin is a drop you
 * drag (or hop with the arrow keys): it lands on a place with a squash, and
 * the place's card pops out above it as cloth.
 */
export const FoldMap = React.forwardRef<FoldMapHandle, FoldMapProps>(function FoldMap(
  { places, trail, title, open, onOpenChange, onReady, className, ...props },
  ref,
) {
  const el = React.useRef<HTMLDivElement>(null);
  const engine = React.useRef<FoldMapEngine | null>(null);
  const cbs = React.useRef({ onOpenChange, onReady });
  useIsoLayoutEffect(() => { cbs.current = { onOpenChange, onReady }; });

  useIsoLayoutEffect(() => {
    const m = mount(() => new FoldMapEngine(el.current!, {
      ...(places && { places }),
      ...(trail && { trail }),
      ...(title && { title }),
      onChange: (o: boolean) => cbs.current.onOpenChange?.(o),
    }));
    engine.current = m.instance;
    let live = true;
    m.instance.ready.then(() => { if (live) cbs.current.onReady?.(); });
    return () => { live = false; m.dispose(); engine.current = null; };
  }, [places, trail, title]);

  // controlled: follow the prop
  React.useEffect(() => {
    const e = engine.current;
    if (!e || open === undefined) return;
    if (open) e.open(); else e.close();
  }, [open]);

  React.useImperativeHandle(ref, () => ({
    open: () => engine.current?.open() ?? Promise.resolve(),
    close: () => engine.current?.close() ?? Promise.resolve(),
    get isOpen() { return engine.current?.isOpen ?? false; },
  }), []);

  return <div ref={el} className={["fui fui-map fmap", className].filter(Boolean).join(" ")} {...props} />;
});
