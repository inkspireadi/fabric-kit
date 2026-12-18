"use client";

import * as React from "react";
import { mount } from "@/lib/fabricui/mount";
import { IsoRoom as IsoRoomEngine } from "@/lib/fabricui/iso-room-engine";
import "./iso-room.css";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export type IsoRoomKind = "sofa" | "armchair" | "coffee-table" | "side-table" | "lamp" | "plant" | "sideboard" | "rug";

export type IsoRoomItem = {
  /** A name you know it by (it comes back in onChange). */
  id?: string;
  kind: IsoRoomKind;
  /** Its centre, m from the back corner: x along the right-hand back wall, y along the left-hand one. */
  x: number;
  y: number;
  /** Degrees, in quarter turns. 0 has its back to the right-hand back wall. */
  rotation?: number;
  /** What it's called on screen. Default: the kind's name. */
  label?: string;
};

export type IsoRoomProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange"> & {
  /** The room inside the walls, m. Default 5. */
  width?: number;
  /** Default 4. */
  depth?: number;
  /** How tall the two back walls are, m. Default 1.5. */
  wallHeight?: number;
  /** The furniture. Default: a living room. */
  items?: IsoRoomItem[];
  /** The grid a piece settles onto when let go, m. Default 0.1; 0 for none. */
  snap?: number;
  /** After each move or turn: where everything is now. */
  onChange?: (items: Array<{ id: string; kind: IsoRoomKind; x: number; y: number; rotation: number }>) => void;
};

/**
 * Iso Room. An isometric room drawn in hairlines, for laying out furniture.
 * Drag a piece and it lifts, leans into the move, lines up with the pieces
 * around it, slides along the walls, and settles
 * onto the grid when you let go. Turn it with the handle beside its name, a
 * double-click or R (Shift: an eighth). Pieces can be tabbed to and moved
 * with the arrow keys.
 */
export function IsoRoom({ width = 5, depth = 4, wallHeight = 1.5, items, snap = 0.1, onChange, className, ...props }: IsoRoomProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const engine = React.useRef<IsoRoomEngine | null>(null);
  const change = React.useRef(onChange);
  useIsoLayoutEffect(() => { change.current = onChange; }, [onChange]);
  useIsoLayoutEffect(() => {
    const m = mount(() => new IsoRoomEngine(root.current!, { width, depth, wallHeight, snap, ...(items ? { items } : {}), onChange: l => change.current?.(l as Parameters<NonNullable<IsoRoomProps["onChange"]>>[0]) }));
    engine.current = m.instance;
    return () => { engine.current = null; m.dispose(); };
    // set once; changes are passed on below
  }, []);
  useIsoLayoutEffect(() => { engine.current?.set({ width, depth, wallHeight, snap, ...(items ? { items } : {}) }); }, [width, depth, wallHeight, snap, items]);
  return <div ref={root} className={`fui fui-iso-room iso ${className ?? ""}`} {...props} />;
}
