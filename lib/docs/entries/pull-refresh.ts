import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "pull-refresh",
  title: "Pull to refresh",
  group: "Display",
  isNew: true,
  description: "Pull a list down from the top and it's cloth in your hand: the edge dips to your finger and folds fan out from it. Let go past the line and it refreshes.",
  files: ["components/fabricui/pull-refresh.tsx", "components/fabricui/pull-refresh.css", "lib/fabricui/pull-refresh-engine.js"],
  shared: ["lib/fabricui/mount.js", "lib/fabricui/snapshot.js", "lib/fabricui/cloth-drop.js", "lib/fabricui/dither.js"],
  usage: `"use client";

import * as React from "react";
import { PullToRefresh } from "@/components/fabricui/pull-refresh";

export function Inbox() {
  const [mail, setMail] = React.useState(["Fitting on Thursday", "Wool samples"]);
  return (
    <PullToRefresh
      className="h-[440px] w-full max-w-sm"
      onRefresh={async () => {
        const fresh = await fetch("/api/mail").then(r => r.json());
        setMail(fresh);
      }}
    >
      <ul>
        {mail.map(m => <li key={m} className="px-5 py-3">{m}</li>)}
      </ul>
    </PullToRefresh>
  );
}`,
  props: [
    { name: "children", type: "ReactNode", description: "The list. It scrolls inside; pulling works when it's scrolled to the top." },
    { name: "onRefresh", type: "() => Promise<unknown> | void", description: "Called when it's let go past the line. It hangs open over the spinner until the promise settles." },
    { name: "threshold", type: "number", default: "72", description: "How far to pull before letting go refreshes, in px." },
    { name: "labels", type: "{ pull?, release?, refreshing?, done? }", default: "\"Pull to refresh\" …", description: "The words beside the spinner at each step." },
    { name: "haptics", type: "boolean", default: "true", description: "A tick as it passes the line, on phones that can (Android)." },
    { name: "className", type: "string", description: "Its size. 380 × 336 by default." },
    { name: "ref", type: "{ refresh(): void }", description: "Refresh from outside (a button, a keyboard shortcut): it opens, calls onRefresh and closes, as if pulled." },
  ],
};

export default entry;
