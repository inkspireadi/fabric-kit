import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "folder",
  title: "Folder",
  group: "Display",
  isNew: true,
  description: "A folder made of fabric, black in dark mode and white in light, woven and stitched, with papers in it. Point at it and they peek up; click it, or pull the front down, and it tips open as the papers rise and fan out. The front gives like cloth under your hand.",
  files: ["components/fabricui/folder.tsx", "components/fabricui/folder.css", "lib/fabricui/folder-engine.js"],
  shared: ["lib/fabricui/mount.js", "lib/fabricui/snapshot.js", "lib/fabricui/cloth-drop.js", "lib/fabricui/dither.js"],
  usage: `"use client";

import * as React from "react";
import { Folder } from "@/components/fabricui/folder";

export function Projects() {
  const [open, setOpen] = React.useState(false);
  return (
    <Folder open={open} onOpenChange={setOpen} label="Projects">
      <p>Brand refresh</p>
      <p>Q3 roadmap</p>
      <p>Launch notes</p>
    </Folder>
  );
}`,
  props: [
    { name: "open", type: "boolean", description: "Open or shut, if you control it." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Start open, when you don't." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it's opened or shut: a click, a pull on the front, Enter or Space. Escape shuts it." },
    { name: "files", type: "number", default: "3", description: "How many blank papers are in it, when it isn't given its own." },
    { name: "children", type: "ReactNode", description: "Its own papers, back to front: each child is one sheet." },
    { name: "label", type: "string", default: "\"Folder\"", description: "What screen readers call it." },
    { name: "className", type: "string", description: "Its size. 224 × 200 by default." },
    { name: "ref", type: "{ open(), close(), toggle() }", description: "Open or shut it from outside." },
  ],
};

export default entry;
