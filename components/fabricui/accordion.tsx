"use client";

import * as React from "react";
import { mount } from "@/lib/fabricui/mount";
import { Accordion as AccordionEngine } from "@/lib/fabricui/accordion-engine";
import "./accordion.css";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export type AccordionProps = Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> & {
  /** The open item's index, -1 for none (controlled). Leave out to let it keep its own. */
  value?: number;
  /** The item open at first when uncontrolled (-1: none). */
  defaultValue?: number;
  /** Called with the open item's index (-1: none) when one is clicked open or shut. */
  onValueChange?: (value: number) => void;
  /** `AccordionItem`s. */
  children: React.ReactNode;
};

export type AccordionItemProps = {
  /** The question (the trigger). */
  title: React.ReactNode;
  /** The answer: paragraphs (`<p>`), or anything else. */
  children: React.ReactNode;
};

const ItemContext = React.createContext<{ index: number; open: boolean; id: string }>({ index: 0, open: false, id: "acc" });

/**
 * Accordion. One answer open at a time (opening one collapses the other;
 * clicking the open one closes it). Answers drop open as cloth, in the flow,
 * so the questions below move with the falling fabric, and collapse plainly.
 * Arrow keys (and Home/End) move between questions.
 */
export function Accordion({ value, defaultValue = 0, onValueChange, className, children, ...props }: AccordionProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const engine = React.useRef<AccordionEngine | null>(null);
  const onChange = React.useRef(onValueChange);
  useIsoLayoutEffect(() => { onChange.current = onValueChange; });
  // the first render's open item: the markup starts there, the engine takes it from there
  const [initial] = React.useState(() => value ?? defaultValue);
  const id = React.useId();
  const syncing = React.useRef(false);

  useIsoLayoutEffect(() => {
    const el = root.current!;
    const m = mount(() => new AccordionEngine(el, [...el.children] as HTMLElement[], {
      open: initial,
      onChange: i => { if (!syncing.current) onChange.current?.(i); },
    }));
    engine.current = m.instance;
    return () => { m.dispose(); engine.current = null; };
  }, [initial]);

  // controlled: follow the prop
  React.useEffect(() => {
    const e = engine.current;
    if (!e || value === undefined || value === e.openIndex) return;
    syncing.current = true;
    e.toggle(value < 0 ? e.openIndex : value);
    syncing.current = false;
  }, [value]);

  const items = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <div ref={root} className={["fui fui-accordion acc", className].filter(Boolean).join(" ")} {...props}>
      {items.map((child, i) => (
        <ItemContext.Provider key={child.key ?? i} value={{ index: i, open: i === initial, id }}>{child}</ItemContext.Provider>
      ))}
    </div>
  );
}

/** One question and its answer, inside an `Accordion`. */
export function AccordionItem({ title, children }: AccordionItemProps) {
  const { index: i, open, id } = React.useContext(ItemContext);
  // drawn as the engine leaves it at rest (open: shown; closed: tucked behind its question)
  return (
    <div className="acc__item" data-open={open ? "" : undefined} data-visible={open ? "" : undefined}>
      <button className="acc__trigger" id={`${id}q${i}`} type="button" aria-expanded={open} aria-controls={`${id}a${i}`}>
        <span>{title}</span><svg className="icon acc__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" /></svg>
      </button>
      <div className="cloth acc__cloth" aria-hidden="true"><canvas></canvas></div>
      <div className="acc__body" id={`${id}a${i}`} role="region" aria-labelledby={`${id}q${i}`} style={open ? undefined : { height: "15px" }}>
        <div className="acc__inner" inert={!open}>{children}</div>
      </div>
    </div>
  );
}
