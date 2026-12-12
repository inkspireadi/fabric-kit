import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "pull-cord",
  title: "Pull Cord",
  group: "Inputs",
  isNew: true,
  description: "A switch on a cord. Pull the bead down until it clicks, audibly, and it flips; let go and the cord's reeled back in, bobbing and swaying until it settles. Tap it and it's pulled for you, brush past it and it swings. Made for a theme toggle.",
  files: ["components/fabricui/pull-cord.tsx", "components/fabricui/pull-cord.css", "lib/fabricui/pull-cord-engine.js"],
  shared: ["lib/fabricui/mount.js"],
  usage: `"use client";

import { useTheme } from "next-themes";
import { PullCord } from "@/components/fabricui/pull-cord";

export function ThemeCord() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <PullCord
      className="fixed right-8 top-0"
      label="Light mode"
      checked={resolvedTheme === "light"}
      onCheckedChange={on => setTheme(on ? "light" : "dark")}
    />
  );
}`,
  props: [
    { name: "checked", type: "boolean", description: "On or off, if you control it." },
    { name: "defaultChecked", type: "boolean", default: "false", description: "The starting state, when you don't." },
    { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called each time a pull clicks it over: a pull, a tap on the bead, Enter or Space." },
    { name: "length", type: "number", default: "140", description: "How far the cord hangs, from its mount to the bead, in px." },
    { name: "sound", type: "boolean", default: "true", description: "A click as it flips and a lighter one as the cord goes back up, made in the browser (no files)." },
    { name: "label", type: "string", default: "\"Toggle\"", description: "What screen readers call it." },
    { name: "className", type: "string", description: "Where it hangs. Put it at the top of what it hangs from." },
  ],
};

export default entry;
