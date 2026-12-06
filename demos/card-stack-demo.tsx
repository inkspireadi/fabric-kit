"use client";

import * as React from "react";
import { CardStack } from "@/components/fabricui/card-stack";
import { Avatar } from "@/components/fabricui/avatar";
import { Badge } from "@/components/fabricui/badge";
import { Slides } from "@/components/docs/slides";

const text = "text-[var(--fabric-text)]", mid = "text-[var(--fabric-text-mid)]", dim = "text-[var(--fabric-text-dim)]";

/** One deck: drag or flick the top card (or focus it and use the arrow keys). */
function Deck({ label, width, children }: { label: string; width: string; children: React.ReactNode[] }) {
  return (
    <CardStack label={label} className={width}>
      {children}
    </CardStack>
  );
}

// ---------------------------------------------------------------- swatches

// woven-looking swatches, in CSS: a twill's diagonal, a plain weave's cross, a herringbone's zigzag
const twill = (c: string) => `repeating-linear-gradient(135deg, rgb(255 255 255 / 0.07) 0 2px, transparent 2px 5px), linear-gradient(${c}, ${c})`;
const plain = (c: string) => `repeating-linear-gradient(0deg, rgb(0 0 0 / 0.06) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgb(255 255 255 / 0.1) 0 1px, transparent 1px 4px), linear-gradient(${c}, ${c})`;
const pile = (c: string) => `radial-gradient(120% 90% at 30% 20%, rgb(255 255 255 / 0.14), transparent 60%), linear-gradient(${c}, ${c})`;
const herring = (c: string) => `repeating-linear-gradient(45deg, rgb(255 255 255 / 0.08) 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, rgb(0 0 0 / 0.1) 0 2px, transparent 2px 6px), linear-gradient(${c}, ${c})`;

const SWATCHES = [
  { name: "Selvedge denim", weave: "Cotton twill · 14 oz", note: "Woven narrow on old shuttle looms, so the edge finishes itself.", bg: twill("#2e3b52") },
  { name: "Irish linen", weave: "Flax plain weave · 180 gsm", note: "Crisp at first, and softer every wash. Creases are part of it.", bg: plain("#c9bb9d") },
  { name: "Silk velvet", weave: "Silk pile · 320 gsm", note: "A short dense pile that turns darker or lighter as it moves.", bg: pile("#5a2130") },
  { name: "Herringbone wool", weave: "Wool twill · 380 gsm", note: "A twill that reverses every few threads into a broken zigzag.", bg: herring("#67645d") },
  { name: "Washed habotai", weave: "Silk plain weave · 16 mm", note: "Light enough to hold the air. Sand-washed to a matte hand.", bg: pile("#cdb9a8") },
];

const swatches = SWATCHES.map((s, n) => (
  <div key={s.name} className="flex flex-col p-2">
    <div className="h-[176px] rounded-[calc(var(--fabric-radius)-8px)]" style={{ backgroundImage: s.bg }} />
    <div className="flex flex-col px-3 pb-3 pt-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className={`m-0 text-[15px] font-medium tracking-[-0.01em] ${text}`}>{s.name}</p>
        <p className={`m-0 font-mono text-[11px] ${dim}`}>{String(n + 1).padStart(2, "0")}</p>
      </div>
      <p className={`m-0 mt-1 text-[12.5px] ${dim}`}>{s.weave}</p>
      <p className={`m-0 mt-3 text-pretty text-[13px] leading-[19px] ${mid}`}>{s.note}</p>
    </div>
  </div>
));

// ---------------------------------------------------------------- people

const PEOPLE = [
  { name: "Maya Okafor", role: "Pattern cutter", place: "Lagos", bio: "Drafts every pattern by hand first, then digitises the one that fits.", pieces: 148, since: 2019 },
  { name: "Theo Lindqvist", role: "Weaver", place: "Gothenburg", bio: "Runs a twelve-shaft loom out of a former boathouse. Mostly wool.", pieces: 61, since: 2021 },
  { name: "Inés Duarte", role: "Natural dyer", place: "Porto", bio: "Indigo vats, madder root and whatever the market threw out that week.", pieces: 93, since: 2020 },
  { name: "Kenji Arai", role: "Tailor", place: "Osaka", bio: "Unstructured jackets, half-canvassed, finished with hand-sewn buttonholes.", pieces: 210, since: 2016 },
  { name: "Ruth Mbeki", role: "Knitwear", place: "Cape Town", bio: "Chunky gauge, undyed yarn, and a soft spot for a dropped stitch.", pieces: 77, since: 2022 },
];

const people = PEOPLE.map(p => (
  <div key={p.name} className="flex flex-col p-5">
    <div className="flex items-center gap-3">
      <Avatar name={p.name} weave size="lg" />
      <div className="flex min-w-0 flex-col">
        <p className={`m-0 text-[15px] font-medium tracking-[-0.01em] ${text}`}>{p.name}</p>
        <p className={`m-0 mt-0.5 text-[12.5px] ${dim}`}>{p.role} · {p.place}</p>
      </div>
    </div>
    <p className={`m-0 mt-4 text-pretty text-[13px] leading-[19px] ${mid}`}>{p.bio}</p>
    <div className="mt-4 flex gap-1.5">
      <Badge variant="outline" size="sm">{p.pieces} pieces</Badge>
      <Badge variant="outline" size="sm">Since {p.since}</Badge>
    </div>
  </div>
));

// ---------------------------------------------------------------- flashcards

const TERMS = [
  { word: "Selvedge", say: "/ˈsɛl.vɪdʒ/", means: "The tightly woven edge of a fabric, finished so it won't fray." },
  { word: "Warp", say: "/wɔːp/", means: "The threads held taut on the loom, running the length of the cloth." },
  { word: "Weft", say: "/wɛft/", means: "The thread passed over and under the warp, across the cloth." },
  { word: "Bias", say: "/ˈbaɪ.əs/", means: "Forty-five degrees to the grain, where a woven fabric stretches most." },
  { word: "Nap", say: "/næp/", means: "The raised surface of a fabric, which looks different brushed each way." },
];

const flashcards = TERMS.map((t, n) => (
  <div key={t.word} className="flex h-[236px] flex-col justify-between p-6">
    <p className={`m-0 font-mono text-[11px] uppercase tracking-[0.08em] ${dim}`}>Term {n + 1}</p>
    <div>
      <p className={`m-0 text-[34px] font-medium leading-none tracking-[-0.035em] ${text}`}>{t.word}</p>
      <p className={`m-0 mt-2 font-mono text-[12px] ${dim}`}>{t.say}</p>
    </div>
    <p className={`m-0 text-pretty text-[13px] leading-[19px] ${mid}`}>{t.means}</p>
  </div>
));

// ---------------------------------------------------------------- tickets

const EVENTS = [
  { what: "Weaving night", where: "Studio 4, Canal St", when: "Fri 12 Dec", time: "19:00", seat: "Loom 3", code: "WV-0412" },
  { what: "Indigo dye workshop", where: "The Yard, Hackney", when: "Sat 13 Dec", time: "10:30", seat: "Vat B", code: "ID-1308" },
  { what: "Mending circle", where: "Library, 2nd floor", when: "Sun 14 Dec", time: "14:00", seat: "Table 6", code: "MC-2201" },
  { what: "Textile fair", where: "Hall 2, Old Market", when: "Thu 18 Dec", time: "09:00", seat: "General", code: "TF-0918" },
  { what: "Pattern cutting 101", where: "Room 12, Atelier", when: "Sat 20 Dec", time: "11:00", seat: "Bench 2", code: "PC-1011" },
];

// a barcode: stripes of a few widths, from the ticket's code
const bars = (code: string) => {
  let x = 0;
  const stops: string[] = [];
  for (const ch of code.repeat(7)) {
    const w = 1 + (ch.charCodeAt(0) % 3), g = 1 + (ch.charCodeAt(0) % 2);
    stops.push(`currentColor ${x}px ${x + w}px`, `transparent ${x + w}px ${x + w + g}px`);
    x += w + g;
  }
  return `linear-gradient(90deg, ${stops.join(", ")})`;
};

const tickets = EVENTS.map(e => (
  <div key={e.code} className="flex flex-col">
    <div className="flex flex-col p-5 pb-4">
      <p className={`m-0 font-mono text-[11px] uppercase tracking-[0.08em] ${dim}`}>Admit one</p>
      <p className={`m-0 mt-2 text-[20px] font-medium leading-tight tracking-[-0.02em] ${text}`}>{e.what}</p>
      <p className={`m-0 mt-1 text-[12.5px] ${dim}`}>{e.where}</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[["Date", e.when], ["Time", e.time], ["Place", e.seat]].map(([k, v]) => (
          <div key={k}>
            <p className={`m-0 text-[11px] ${dim}`}>{k}</p>
            <p className={`m-0 mt-0.5 text-[13px] ${text}`}>{v}</p>
          </div>
        ))}
      </div>
    </div>
    <div className="mx-5 border-t border-dashed border-[var(--fabric-line)]" />
    <div className="flex items-end justify-between gap-4 p-5 pt-4">
      <div className={`h-9 flex-1 ${mid}`} style={{ backgroundImage: bars(e.code), backgroundRepeat: "no-repeat" }} />
      <p className={`m-0 font-mono text-[11px] ${dim}`}>{e.code}</p>
    </div>
  </div>
));

export default function CardStackDemo() {
  return (
    <Slides labels={["Swatches", "People", "Flashcards", "Tickets"]}>
      <Deck label="Fabric swatches" width="w-[288px]">{swatches}</Deck>
      <Deck label="Makers" width="w-[300px]">{people}</Deck>
      <Deck label="Textile terms" width="w-[300px]">{flashcards}</Deck>
      <Deck label="Tickets" width="w-[300px]">{tickets}</Deck>
    </Slides>
  );
}
