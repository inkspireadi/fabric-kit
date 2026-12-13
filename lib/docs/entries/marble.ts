import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "marble",
  title: "Marble",
  group: "Display",
  isNew: true,
  description: "A glass marble lying on a page of text. Drag it and let go to roll it: it rumbles across and clicks off the edges. The words under it come up magnified, bent round the glass and in white, while the rest of the page stays grey.",
  files: ["components/fabricui/marble.tsx", "components/fabricui/marble.css", "lib/fabricui/marble-engine.js"],
  shared: ["lib/fabricui/mount.js"],
  usage: `"use client";

import { Marble } from "@/components/fabricui/marble";

export function Essay() {
  return (
    <Marble style={{ height: 480, aspectRatio: "auto" }}>
      <p>Glass is a liquid that forgot to keep moving.</p>
      <p>Set a marble on a page and the words under it swell.</p>
    </Marble>
  );
}`,
  props: [
    { name: "children", type: "ReactNode", description: "The page: paragraphs or plain text. It's real text, so it can be selected and read out. It fades out at the top and bottom (--mbl-fade)." },
    { name: "size", type: "number", default: "140", description: "The marble's width, px. In a small box it shrinks to fit." },
    { name: "sound", type: "boolean", default: "true", description: "A glassy click when it knocks off an edge, harder the faster it hits, and a soft rumble while it rolls. Made in the browser, no audio files. It starts once someone first touches the marble." },
    { name: "label", type: "string", description: "What the marble is read as. It can be focused and rolled with the arrow keys." },
    { name: "className", type: "string", description: "It fills the width it's given, at 16:10. Set a height (and aspect-ratio: auto) to fill a box. The page is --mbl-bg, its words the text colour, and the words through the glass --mbl-lens." },
  ],
};

export default entry;
