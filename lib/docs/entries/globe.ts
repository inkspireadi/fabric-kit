import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "globe",
  title: "Globe",
  group: "Inputs",
  isNew: true,
  description: "A country switcher. A globe of 1-bit dots with every country on a dial around it, down its side or curving over a half globe: scroll, drag or type to turn the dial, and the globe turns to each country as it comes round, spinning faster the faster you go. When it comes to rest, a marker drops onto the country and a ripple runs out across the globe.",
  files: ["components/fabricui/globe.tsx", "components/fabricui/globe.css", "lib/fabricui/globe-engine.js", "lib/fabricui/globe-countries.js"],
  shared: ["lib/fabricui/mount.js"],
  usage: `"use client";

import { useState } from "react";
import { Globe } from "@/components/fabricui/globe";

export function CountryPicker() {
  const [country, setCountry] = useState("JP");
  return <Globe value={country} onValueChange={setCountry} />;
}`,
  props: [
    { name: "value", type: "string", description: "The chosen country's ISO code, if you control it. Changing it turns the dial there." },
    { name: "defaultValue", type: "string", description: "The country it starts on, when you don't. Left out, it's the visitor's own, from their browser's language." },
    { name: "onValueChange", type: "(code: string) => void", description: "Called with the ISO code when the dial comes to rest on a different country (not for each one it passes)." },
    { name: "countries", type: "{ code, name, lat, lng }[]", default: "COUNTRIES", description: "What's on the dial, in order: all 209 by default, or your own list (the countries you ship to, say). COUNTRIES is exported to filter from." },
    { name: "sound", type: "boolean", default: "true", description: "A tick as each country passes and a soft knock as it settles, made in the browser (no files)." },
    { name: "layout", type: '"side" | "dome"', default: '"side"', description: "The whole globe with the dial curving down its right side, or the globe's top half rising from the bottom edge with the dial curving over it (drag it sideways)." },
    { name: "label", type: "string", default: "\"Country\"", description: "What screen readers call the dial." },
    { name: "className", type: "string", description: "It fills the width it's given (up to 600 px), at 10:7 (the dome at 5:3)." },
  ],
};

export default entry;
