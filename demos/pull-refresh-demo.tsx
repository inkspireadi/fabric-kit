"use client";

import * as React from "react";
import { PullToRefresh } from "@/components/fabricui/pull-refresh";
import { Avatar } from "@/components/fabricui/avatar";
import { Badge } from "@/components/fabricui/badge";
import { Slides } from "@/components/docs/slides";

const text = "text-[var(--fabric-text)]", mid = "text-[var(--fabric-text-mid)]", dim = "text-[var(--fabric-text-dim)]";
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

// ---------------------------------------------------------------- inbox

type Mail = { id: number; from: string; subject: string; preview: string; time: string; unread?: boolean };

const MAIL: Mail[] = [
  { id: 1, from: "Maya Okafor", subject: "Fitting on Thursday", preview: "Can we move it to 3pm? The muslin for the jacket won't be back until after lunch.", time: "9:41", unread: true },
  { id: 2, from: "Theo Lindqvist", subject: "Wool samples", preview: "Six swatches in the post today. The grey herringbone is the one I'd go with.", time: "8:12" },
  { id: 3, from: "Inés Duarte", subject: "Indigo vat is ready", preview: "Third dip came out darker than we hoped, so I've held back the scarves.", time: "Yesterday" },
  { id: 4, from: "Kenji Arai", subject: "Buttonholes", preview: "Hand-sewn on the first two jackets. Photos attached, tell me what you think.", time: "Yesterday" },
  { id: 5, from: "Ruth Mbeki", subject: "Yarn order", preview: "Undyed merino, 12 cones. Invoice to follow when it ships.", time: "Mon" },
  { id: 6, from: "Studio", subject: "Rent reminder", preview: "Due on the first, as always. The heating's been fixed at last.", time: "Mon" },
  { id: 7, from: "Ada Lee", subject: "Lookbook proofs", preview: "Pages 4 to 9 are in the shared folder. The linen spread looks lovely.", time: "Sun" },
];

const INCOMING: Omit<Mail, "id" | "time">[] = [
  { from: "Sam Rivera", subject: "Shoot moved to Friday", preview: "The light's better then anyway. Same place, an hour earlier." },
  { from: "Noor Haddad", subject: "Silk arrived", preview: "Two bolts of the washed habotai, and it's even softer than the sample." },
  { from: "Jon Park", subject: "Pattern files", preview: "Graded the trousers up to size 14. Nothing odd in the crotch curve this time." },
  { from: "Mira Chen", subject: "Coffee?", preview: "I'm near the studio after four if you've got a minute." },
];

function Inbox() {
  const [mail, setMail] = React.useState(MAIL);
  const next = React.useRef(0);
  const refresh = async () => {
    await wait(1400);
    const m = INCOMING[next.current++ % INCOMING.length];
    setMail(ms => [{ ...m, id: Date.now(), time: "Now", unread: true }, ...ms].slice(0, 12));
  };
  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="flex items-baseline justify-between px-5 pb-2 pt-5">
        <p className={`m-0 text-[15px] font-medium tracking-[-0.01em] ${text}`}>Inbox</p>
        <p className={`m-0 text-[12px] ${dim}`}>{mail.filter(m => m.unread).length} unread</p>
      </div>
      <ul className="m-0 list-none p-2 pt-0">
        {mail.map(m => (
          <li key={m.id} className="flex gap-3 rounded-[12px] px-3 py-3">
            <Avatar name={m.from} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className={`m-0 truncate text-[13.5px] ${m.unread ? `font-medium ${text}` : mid}`}>{m.from}</p>
                <p className={`m-0 flex-none text-[11.5px] tabular-nums ${dim}`}>{m.time}</p>
              </div>
              <p className={`m-0 mt-0.5 truncate text-[13px] ${m.unread ? text : mid}`}>{m.subject}</p>
              <p className={`m-0 mt-0.5 line-clamp-1 text-[12.5px] ${dim}`}>{m.preview}</p>
            </div>
          </li>
        ))}
      </ul>
    </PullToRefresh>
  );
}

// ---------------------------------------------------------------- deploys

type Deploy = { id: number; message: string; branch: string; time: string; state: "Ready" | "Building" | "Failed" };

const DEPLOYS: Deploy[] = [
  { id: 1, message: "Soften the drawer's fold shade", branch: "main", time: "2m ago", state: "Building" },
  { id: 2, message: "Card stack: grab a card mid-landing", branch: "main", time: "18m ago", state: "Ready" },
  { id: 3, message: "Fix the mono font on the cloth", branch: "fix/cloth-font", time: "1h ago", state: "Ready" },
  { id: 4, message: "Zipper teeth catch on fast drags", branch: "zipper", time: "3h ago", state: "Failed" },
  { id: 5, message: "Light mode borders, take two", branch: "main", time: "Yesterday", state: "Ready" },
  { id: 6, message: "Calendar drops from its trigger", branch: "main", time: "Yesterday", state: "Ready" },
  { id: 7, message: "Bump Next to 16.1", branch: "deps", time: "Mon", state: "Ready" },
];

const PUSHES = ["Tension folds on pull to refresh", "Snapshot keeps the page's fonts", "Tighten the toast's drop", "Docs: one component per slide"];

const VARIANT = { Ready: "success", Building: "default", Failed: "danger" } as const;

function Deploys() {
  const [list, setList] = React.useState(DEPLOYS);
  const next = React.useRef(0);
  const refresh = async () => {
    await wait(1200);
    const message = PUSHES[next.current++ % PUSHES.length];
    // what was building is done, and the latest push is building
    setList(ds => [{ id: Date.now(), message, branch: "main", time: "Just now", state: "Building" as const },
      ...ds.map(d => (d.state === "Building" ? { ...d, state: "Ready" as const } : d))].slice(0, 12));
  };
  return (
    <PullToRefresh onRefresh={refresh} labels={{ pull: "Pull to check", release: "Let go to check", refreshing: "Checking deploys", done: "All caught up" }}>
      <div className="flex items-baseline justify-between px-5 pb-2 pt-5">
        <p className={`m-0 text-[15px] font-medium tracking-[-0.01em] ${text}`}>Deploys</p>
        <p className={`m-0 font-mono text-[11px] ${dim}`}>fabric-kit</p>
      </div>
      <ul className="m-0 list-none p-2 pt-0">
        {list.map(d => (
          <li key={d.id} className="flex items-center gap-3 rounded-[12px] px-3 py-3">
            <div className="min-w-0 flex-1">
              <p className={`m-0 truncate text-[13.5px] ${text}`}>{d.message}</p>
              <p className={`m-0 mt-1 truncate text-[12px] ${dim}`}><span className="font-mono text-[11px]">{d.branch}</span> · {d.time}</p>
            </div>
            <Badge size="sm" variant={VARIANT[d.state]} dot busy={d.state === "Building"}>{d.state}</Badge>
          </li>
        ))}
      </ul>
    </PullToRefresh>
  );
}

export default function PullRefreshDemo() {
  return (
    <Slides labels={["Inbox", "Deploys"]}>
      <Inbox />
      <Deploys />
    </Slides>
  );
}
