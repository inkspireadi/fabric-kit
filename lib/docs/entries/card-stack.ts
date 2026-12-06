import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "card-stack",
  title: "Card stack",
  group: "Display",
  isNew: true,
  description: "A deck of cards made of cloth. Take hold of the top one and it lifts where you hold it; flick it and it's thrown off, flapping, to the back.",
  files: ["components/fabricui/card-stack.tsx", "components/fabricui/card-stack.css", "lib/fabricui/card-stack-engine.js"],
  shared: ["lib/fabricui/mount.js", "lib/fabricui/cloth-drop.js", "lib/fabricui/dither.js"],
  usage: `"use client";

import * as React from "react";
import { CardStack, type CardStackHandle } from "@/components/fabricui/card-stack";

export function Swatches() {
  const deck = React.useRef<CardStackHandle>(null);
  return (
    <CardStack ref={deck} className="w-72" onIndexChange={i => console.log(i)}>
      <div className="p-6">Selvedge denim</div>
      <div className="p-6">Irish linen</div>
      <div className="p-6">Silk velvet</div>
    </CardStack>
  );
}`,
  props: [
    { name: "children", type: "ReactNode", description: "One child per card. The largest sets the deck's size." },
    { name: "defaultIndex", type: "number", default: "0", description: "The card on top at the start." },
    { name: "onIndexChange", type: "(index: number) => void", description: "Called with the index of the card that's come to the top." },
    { name: "label", type: "string", default: "\"Cards\"", description: "What screen readers call the deck. It's focusable: the arrow keys throw the top card off and bring the last one back." },
    { name: "ref", type: "{ next(): void; prev(): void }", description: "Throw the top card off, or bring the back one in again, from outside." },
  ],
};

export default entry;
