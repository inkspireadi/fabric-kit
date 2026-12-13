"use client";

import * as React from "react";
import { mount } from "@/lib/fabricui/mount";
import { GlobeDial } from "@/lib/fabricui/globe-engine";
import "./globe.css";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export type Country = { code: string; name: string; lat: number; lng: number };

/** Every country, A to Z (ISO 3166 code, name, and where its label sits). */
export const COUNTRIES: Country[] = GlobeDial.COUNTRIES;

// enough words for the dial at any size
const POOL = 25;

export type GlobeProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> & {
  /** The chosen country's ISO code (controlled). */
  value?: string;
  /** The country it starts on, when uncontrolled. Defaults to the visitor's, from their browser's language. */
  defaultValue?: string;
  /** Called with the ISO code when the dial comes to rest on a different country. */
  onValueChange?: (code: string) => void;
  /** What's on the dial, in order. All of them by default. */
  countries?: Country[];
  /** A tick as each country passes and a soft knock as it settles, made in the browser (no files). */
  sound?: boolean;
  /** "side": the whole globe, the dial down its right side. "dome": the globe's top half, the dial curving over it. */
  layout?: "side" | "dome";
  /** What screen readers call the dial. */
  label?: string;
};

/** The visitor's country, from the browser's language ("en-IN" → IN), if it's on the dial. */
function guess(countries: Country[]) {
  if (typeof navigator === "undefined") return undefined;
  for (const l of navigator.languages ?? [navigator.language]) {
    const region = l.split("-")[1]?.toUpperCase();
    if (region && countries.some(c => c.code === region)) return region;
  }
  return undefined;
}

/**
 * Globe: a country switcher. A globe of 1-bit dots with the countries on a
 * dial around it (down its side, or curving over the top of a half globe). Scroll, drag or use the arrow keys (or type a name) to turn
 * the dial; the globe turns to each country as it comes round, and spins
 * faster the faster you turn it. When it comes to rest, a marker drops onto
 * the country, its dots take the accent colour and a ripple runs out across
 * the globe.
 */
export function Globe({ value, defaultValue, onValueChange, countries = COUNTRIES, sound = true, layout = "side", label = "Country", className, ...props }: GlobeProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const changed = React.useRef(onValueChange);
  useIsoLayoutEffect(() => { changed.current = onValueChange; });
  const id = React.useId();

  const engine = React.useRef<GlobeDial | null>(null);
  const key = `${layout}:${countries.map(c => c.code).join(",")}`;
  useIsoLayoutEffect(() => {
    const m = mount(() => new GlobeDial(root.current!, {
      countries,
      value: value ?? defaultValue ?? guess(countries) ?? countries[0]?.code,
      sound,
      layout,
      onChange: code => changed.current?.(code),
    }));
    engine.current = m.instance;
    return () => { m.dispose(); engine.current = null; };
    // made again only for a new layout or list of countries; sound and value are passed on below
  }, [key]);
  useIsoLayoutEffect(() => { engine.current?.set({ sound }); }, [sound]);
  React.useEffect(() => { if (value) engine.current?.select(value); }, [value]);

  return (
    <div ref={root} className={["fui fui-globe glb", className].filter(Boolean).join(" ")} data-layout={layout} {...props}>
      <canvas className="glb-canvas" aria-hidden="true" />
      <span className="glb-pin" aria-hidden="true"><span className="glb-pin__head" /></span>
      <div className="glb-dial" role="listbox" tabIndex={0} aria-label={label}>
        {Array.from({ length: POOL }, (_, k) => (
          <span key={k} id={`${id}-${k}`} className="glb-opt" role="option" aria-selected="false" />
        ))}
      </div>
      <span className="glb-bracket glb-bracket--open" aria-hidden="true">[</span>
      <span className="glb-bracket glb-bracket--close" aria-hidden="true">]</span>
    </div>
  );
}
