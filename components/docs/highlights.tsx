"use client";

import * as React from "react";
import Link from "next/link";
import { GooSlider } from "@/components/fabricui/goo-slider";
import { GooLiquid } from "@/components/fabricui/goo-liquid";
import { HoldToDelete, type HoldToDeleteHandle } from "@/components/fabricui/hold-to-delete";
import { Gradient } from "@/components/fabricui/gradient";
import { FoldMap } from "@/components/fabricui/map";
import { Dropzone } from "@/components/fabricui/dropzone";
import { Scrubber } from "@/components/fabricui/scrubber";
import { Moon } from "@/components/fabricui/moon";
import { Ripple } from "@/components/fabricui/ripple";
import { Drape } from "@/components/fabricui/drape";
import { Field, FieldLabel, FieldHint } from "@/components/fabricui/input";
import { Textarea } from "@/components/fabricui/textarea";
import { SortableList } from "@/components/fabricui/sortable";
import { Signature } from "@/components/fabricui/signature";
import { Accordion, AccordionItem } from "@/components/fabricui/accordion";
import { IdCard } from "@/components/fabricui/id-card";
import SwitchDemo from "@/demos/switch-demo";
import { FILES } from "@/demos/hold-to-delete-demo";
import { MB, fakeUpload, CLIP, Svg } from "@/demos/dropzone-demo";
import { TALK } from "@/demos/scrubber-demo";
import { SAMPLE } from "@/demos/signature-demo";
import "@/demos/map-demo.css";
import "@/demos/dropzone-demo.css";
import "@/demos/scrubber-demo.css";
import "@/demos/textarea-demo.css";
import "@/components/fabricui/button.css";
import "@/components/landing/landing.css";

/**
 * One card: the live component, ready to use, with its name under it. On hover (or focus, and always on
 * touch screens) a button in the corner goes to the component's page, at its install command.
 * The component is built only as the card comes near the screen.
 */
function Card({ slug, title, meta, className = "", back, style, children }: {
  slug: string; title: string; meta: string; className?: string; back?: React.ReactNode; style: React.CSSProperties; children?: React.ReactNode;
}) {
  const el = React.useRef<HTMLElement>(null);
  const [live, setLive] = React.useState(false);
  React.useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLive(true); io.disconnect(); } }, { rootMargin: "300px 0px" });
    io.observe(el.current!);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={el} className={`bento-tile hl-card fui ${className}`} style={style}>
      {back && <div className="bento-back">{live && back}</div>}
      <div className="hl-stage">{live && children}</div>
      <div className="bento-cap">
        <h3>{title}</h3>
        <p>{meta}</p>
      </div>
      <Link href={`/docs/${slug}#installation`} className="hl-open fui-btn fui-btn--soft fui-btn--sm">
        Install
        <svg viewBox="0 0 24 24" aria-hidden="true" className="icon" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
        <span className="sr-only">{title}</span>
      </Link>
    </article>
  );
}

function MapCard(p: CardPlace) {
  const stage = React.useRef<HTMLDivElement>(null);
  return (
    <Card {...p} slug="map" title="Map" meta="Click to unfold it, drag it by a corner, drop the pin on a place" className={`bento-map ${p.className}`}>
      <div className="demo-map">
        <div ref={stage} className="mp-stage bento-mp">
          <FoldMap onOpenChange={open => stage.current?.toggleAttribute("data-open", open)} onReady={() => stage.current?.setAttribute("data-ready", "")} />
        </div>
      </div>
    </Card>
  );
}

const ORBS = {
  moon: { title: "Moon", meta: "An eclipse slides across a moon of dots", Orb: Moon },
  ripple: { title: "Ripple", meta: "Creases chase across a ball of dots", Orb: Ripple },
  drape: { title: "Drape", meta: "A cloth of dots lifts and settles", Orb: Drape },
};
function OrbCard({ which, ...p }: CardPlace & { which: keyof typeof ORBS }) {
  const { title, meta, Orb } = ORBS[which];
  return <Card {...p} slug={which} title={title} meta={meta}><Orb state="thinking" size={132} /></Card>;
}

function HoldCard(p: CardPlace) {
  const list = React.useRef<HoldToDeleteHandle>(null);
  return (
    <Card {...p} slug="hold-to-delete" title="Hold to delete" meta="Hold the bin, and cloth gathers the row up">
      <HoldToDelete ref={list} items={FILES.slice(0, 3)} onEmpty={() => setTimeout(() => list.current?.restore(), 1400)} />
    </Card>
  );
}


const TASKS = [
  { title: "Write the announcement", meta: "Mon" },
  { title: "Record the demo video", meta: "Tue" },
  { title: "Prepare the press kit", meta: "Thu" },
  { title: "Brief the support team", meta: "Fri" },
];

const FAQ = [
  { q: "Is it free?", a: "Yes. Copy any component into your project, personal or commercial." },
  { q: "Can I change the code?", a: "Every line. Once installed, it's yours." },
  { q: "Does it work in light mode?", a: "Put data-theme=\"light\" on the page and everything follows." },
];

type CardPlace = { className: string; style: React.CSSProperties };

/**
 * The docs' first page: the components that show the library off, live and ready to use, in a bento
 * whose cards take the size their component needs (one or two columns wide, as tall as it wants).
 * h: height in three columns; h2 (and full2: across both) in two, where one-column cards pair up.
 */
const HL: { key: string; w: 1 | 2; h: number; h2?: number; full2?: boolean; render: (p: CardPlace) => React.ReactNode }[] = [
  { key: "id-card", w: 2, h: 560, render: p => (
    <Card {...p} slug="id-card" title="ID card" meta="Take hold of the card: it swings and creases like cloth" className={`hl-back-card ${p.className}`} back={<IdCard className="hl-id-card" />} />
  ) },
  { key: "moon", w: 1, h: 274, render: p => <OrbCard which="moon" {...p} /> },
  { key: "ripple", w: 1, h: 274, render: p => <OrbCard which="ripple" {...p} /> },
  { key: "map", w: 2, h: 572, render: p => <MapCard {...p} /> },
  { key: "gradient", w: 1, h: 572, h2: 420, render: p => (
    <Card {...p} slug="gradient" title="Gradient" meta="Move over it and the colour stirs" className={`bento-grad bento-grad--dark ${p.className}`} back={<Gradient variant="thermal" />} />
  ) },
  { key: "goo-slider", w: 2, h: 300, render: p => (
    <Card {...p} slug="goo-slider" title="Goo Slider" meta="Hold the knob and the value rises out as a drop">
      <div className="w-[min(420px,100%)] pt-10"><GooSlider label="Volume" defaultValue={46} /></div>
    </Card>
  ) },
  { key: "hold-to-delete", w: 2, h: 360, render: p => <HoldCard {...p} /> },
  { key: "drape", w: 1, h: 672, h2: 420, render: p => <OrbCard which="drape" {...p} /> },
  { key: "scrubber", w: 2, h: 400, render: p => (
    <Card {...p} slug="scrubber" title="Scrubber" meta="Run along the rail; each moment's card follows as cloth" className={`bento-scrub ${p.className}`}>
      <div className="demo-scrub demo-scrub--h"><Scrubber items={TALK} value={0} orientation="horizontal" label="Jump to a chapter" /></div>
    </Card>
  ) },
  { key: "textarea", w: 2, h: 340, render: p => (
    <Card {...p} slug="textarea" title="Textarea" meta="Pull the grip: its dots pinch, and the box stretches">
      <div className="demo-textarea in-screen">
        <Field>
          <FieldLabel>Message</FieldLabel>
          <Textarea placeholder="Write a note to the team…" />
          <FieldHint>Markdown works here.</FieldHint>
        </Field>
      </div>
    </Card>
  ) },
  { key: "sortable", w: 1, h: 370, h2: 440, render: p => (
    <Card {...p} slug="sortable" title="Sortable list" meta="Pick a row up and drag it; it moves like fabric">
      <SortableList items={TASKS} />
    </Card>
  ) },
  { key: "accordion", w: 1, h: 370, h2: 440, render: p => (
    <Card {...p} slug="accordion" title="Accordion" meta="Answers that unfold as cloth">
      <div className="w-[min(320px,100%)]">
        <Accordion id="hl-faq">
          {FAQ.map(f => <AccordionItem key={f.q} title={f.q}><p>{f.a}</p></AccordionItem>)}
        </Accordion>
      </div>
    </Card>
  ) },
  { key: "signature", w: 2, h: 460, render: p => (
    <Card {...p} slug="signature" title="Signature" meta="Sign, then pick an eraser: dust, a cloth wipe, a dither, a melt">
      <Signature name="Mira Chen" caption="Signing for Acme Studio" defaultStrokes={SAMPLE} />
    </Card>
  ) },
  { key: "dropzone", w: 2, h: 420, render: p => (
    <Card {...p} slug="dropzone" title="Dropzone" meta="Drop a PDF on it, or press it to browse">
      <div className="fui demo-dropzone">
        <div className="dzp-card">
          <div className="dzp-head">
            <h2 className="dzp-title">Send for signature</h2>
            <p className="dzp-sub">Attach the contract and we&apos;ll send it to Acme Studio.</p>
          </div>
          <div className="dzp-field">
            <Dropzone compact label="Attach the contract, a PDF: drop it here, or press Enter to browse" icon={<Svg d={CLIP} />}
              title={<>Drop a PDF or <u>browse</u></>} hint="One file, up to 10 MB" upload={fakeUpload} maxSize={10 * MB} accept={[".pdf"]} single handoff={260} settle={0.9} />
          </div>
        </div>
      </div>
    </Card>
  ) },
  { key: "switch", w: 1, h: 440, h2: 440, render: p => (
    <Card {...p} slug="switch" title="Switch" meta="A knob that leans into the move"><SwitchDemo /></Card>
  ) },
  { key: "goo-liquid", w: 1, h: 440, h2: 440, render: p => (
    <Card {...p} slug="goo-slider" title="Goo Liquid" meta="Drag along it; the level flows after you">
      <div className="w-[min(240px,100%)]"><GooLiquid defaultValue={48} label="Volume" /></div>
    </Card>
  ) },
];

export function Highlights() {
  // more cloth canvases than the browser keeps drawing contexts for: hide one it drops rather than show
  // its broken canvas (the component still works, just without the cloth while it moves)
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
            className: `${t.w === 2 ? "hl-wide" : ""} ${t.full2 ? "hl-full2" : ""}`,
            style: { "--h3": `${t.h}px`, "--r3": `span ${(t.h + 12) / 2}`, "--h2": `${t.h2 ?? t.h}px`, "--r2": `span ${((t.h2 ?? t.h) + 12) / 2}` } as React.CSSProperties,
          })}
        </React.Fragment>
      ))}
    </div>
  );
}
