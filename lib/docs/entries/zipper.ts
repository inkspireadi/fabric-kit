import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "zipper",
  title: "Zipper",
  group: "Inputs",
  isNew: true,
  description: "Cloth zipped shut over something. Pull the tab: the teeth part one by one and the flaps peel away.",
  files: ["components/fabricui/zipper.tsx", "components/fabricui/zipper.css", "lib/fabricui/zipper-engine.js"],
  shared: ["lib/fabricui/mount.js", "lib/fabricui/cloth-sheet.js", "lib/fabricui/dither.js"],
  usage: `"use client";

import * as React from "react";
import { Zipper } from "@/components/fabricui/zipper";

export function Pocket() {
  const [open, setOpen] = React.useState(false);
  return (
    <Zipper open={open} onOpenChange={setOpen} className="w-80">
      <div className="grid h-96 place-items-center">
        <p>20% off: ZIPPED-20</p>
      </div>
    </Zipper>
  );
}`,
  props: [
    { name: "open", type: "boolean", description: "Open or zipped, if you control it. Changing it runs the zip open or shut." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Start open, when you don't." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called with true when it's unzipped all the way." },
    { name: "sound", type: "boolean", default: "true", description: "A tick per tooth and a clack at the end, made in the browser (no files)." },
    { name: "haptics", type: "boolean", default: "true", description: "A light buzz while dragging and at the end, on phones that can." },
    { name: "label", type: "string", default: "\"Unzip\"", description: "What screen readers call the pull. It's a slider: arrow keys move it, Enter runs it open." },
    { name: "children", type: "ReactNode", description: "What's zipped inside. It sets the size; it can't be reached until it's open." },
    { name: "ref", type: "{ open(): void; close(): void }", description: "Run it open or shut from outside." },
  ],
};

export default entry;
