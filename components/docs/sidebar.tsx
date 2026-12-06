"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { DOCS_CLOSED_KEY, groupToken } from "@/lib/theme";
import { ThemeToggle } from "@/components/docs/theme-toggle";
import { Badge } from "@/components/fabricui/badge";

export type NavGroup = { label: string; items: { slug: string; title: string; isNew?: boolean }[] };
type NavItem = { href: string; title: string; isNew?: boolean };

const KEY = DOCS_CLOSED_KEY;   // the groups someone closed, remembered between visits

// that list, kept in localStorage and shared with anything showing it
const listeners = new Set<() => void>();
const store = {
  subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  get: () => { try { return localStorage.getItem(KEY) || "[]"; } catch { return "[]"; } },
  set(list: string[]) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} listeners.forEach(fn => fn()); },
};
// a square icon button (the menu, and its close)
const ICON_BTN: React.CSSProperties = { width: 28, padding: 0, justifyContent: "center" };

const parse = (s: string): string[] => { try { const v = JSON.parse(s); return Array.isArray(v) ? v : []; } catch { return []; } };

/**
 * The docs sidebar: each group folds open and closed under its name, its
 * pages hanging off a thin guide line, one dot per page. Every group starts
 * open; the ones you close stay closed between visits, and arriving on a page
 * opens its group. On a phone (900px and under) it's a drawer instead: a bar
 * along the top holds the logo, the theme and a menu button that slides it in.
 */
export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  const all: { label: string; items: NavItem[] }[] = [
    { label: "Get started", items: [{ href: "/docs", title: "Highlights" }, { href: "/docs/installation", title: "Installation" }] },
    ...groups.map(g => ({ label: g.label, items: g.items.map(it => ({ href: `/docs/${it.slug}`, title: it.title, isNew: it.isNew })) })),
  ];
  // (on the server, and in the first paint, every group is open)
  const closed = parse(React.useSyncExternalStore(store.subscribe, store.get, () => "[]"));
  const toggle = (label: string) => store.set(closed.includes(label) ? closed.filter(x => x !== label) : [...closed, label]);
  // arriving on a page opens its group
  const here = all.find(g => g.items.some(it => it.href === path))?.label;
  React.useEffect(() => {
    const now = parse(store.get());
    if (here && now.includes(here)) store.set(now.filter(x => x !== here));
  }, [here]);

  // Until React has read the list, the head script's html[data-docs-closed] keeps those groups
  // shut (the <style> below), so a reload never shows them open and then folding. Once what
  // React shows matches the list, it hands over.
  const closedKey = [...closed].sort().join("|");
  React.useLayoutEffect(() => {
    const html = document.documentElement;
    if (html.dataset.docsClosed === undefined) return;
    if (closedKey === parse(store.get()).sort().join("|")) delete html.dataset.docsClosed;
  }, [closedKey]);
  const preClosed = all.filter(g => g.label !== here).map(g => {
    const t = groupToken(g.label);
    const s = `html[data-docs-closed~="${t}"] [data-group="${t}"]`;
    return `${s} .docs-fold{grid-template-rows:0fr!important;transition:none!important}${s} .docs-chev{rotate:-90deg!important;transition:none!important}`;
  }).join("");

  // the phone drawer: shut again on every page change, and on Escape
  const [drawer, setDrawer] = React.useState(false);
  React.useEffect(() => { setDrawer(false); }, [path]);
  React.useEffect(() => {
    if (!drawer) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer(false); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [drawer]);

  return (
    <>
    {/* the phone's bar along the top */}
    <header className="fixed inset-x-0 top-0 z-40 hidden h-14 items-center justify-between border-b border-white/[0.05] bg-[var(--docs-bg)] px-4 light:border-black/[0.06] max-[900px]:flex">
      <Link href="/docs" className="ml-1 flex items-center gap-[5px] text-[14px] font-medium text-[var(--fabric-text)]">
        <BrandMark size={18} />
        Fabric Kit
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {/* (sizes inline: .fui-btn's `all: unset` would undo utility classes) */}
        <button type="button" aria-label="Open the menu" aria-expanded={drawer} onClick={() => setDrawer(true)} className="fui-btn fui-btn--ghost fui-btn--sm" style={ICON_BTN}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h16" /></svg>
        </button>
      </div>
    </header>
    {/* behind the open drawer: a tap shuts it */}
    <div aria-hidden="true" onClick={() => setDrawer(false)} className={`fixed inset-0 z-40 hidden bg-black/50 transition-opacity duration-300 max-[900px]:block ${drawer ? "opacity-100" : "pointer-events-none opacity-0"}`} />
    <nav aria-label="Components" data-lenis-prevent className={`fixed inset-y-0 left-0 w-[216px] overflow-y-auto overscroll-contain border-r border-white/[0.05] light:border-black/[0.06] px-5 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[900px]:z-50 max-[900px]:w-[264px] max-[900px]:bg-[var(--docs-bg)] max-[900px]:transition-[transform,visibility] max-[900px]:duration-300 max-[900px]:ease-[cubic-bezier(0.23,1,0.32,1)] ${drawer ? "" : "max-[900px]:invisible max-[900px]:-translate-x-full"}`}>
      <div className="mb-[22px] flex h-7 items-center">
        <Link href="/docs" className="ml-2 flex items-center gap-[5px] text-[14px] font-medium text-[var(--fabric-text)]">
          <BrandMark size={18} />
          Fabric Kit
        </Link>
        <span className="ml-auto hidden max-[900px]:inline-flex">
          <button type="button" aria-label="Close the menu" onClick={() => setDrawer(false)} className="fui-btn fui-btn--ghost fui-btn--sm" style={ICON_BTN}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 5 5 19M5 5l14 14" /></svg>
          </button>
        </span>
      </div>
      <style>{preClosed}</style>
      <div className="flex flex-col gap-3">
        {all.map(g => <Group key={g.label} label={g.label} items={g.items} path={path} open={!closed.includes(g.label)} onToggle={() => toggle(g.label)} />)}
      </div>
    </nav>
    </>
  );
}

function Group({ label, items, path, open, onToggle }: { label: string; items: NavItem[]; path: string; open: boolean; onToggle: () => void }) {
  const id = React.useId();
  return (
    <div data-group={groupToken(label)}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className="group flex h-8 w-full items-center justify-between rounded-[9px] px-2 text-[13px] text-[var(--fabric-text-dim)] transition-colors hover:text-[var(--fabric-text-mid)] focus-visible:outline-[var(--fabric-focus)]"
      >
        {label}
        <svg viewBox="0 0 24 24" aria-hidden="true" className={`docs-chev size-[14px] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${open ? "" : "-rotate-90"}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
        </svg>
      </button>
      {/* folds on a grid row, so it opens to exactly its height */}
      <div
        id={id}
        className="docs-fold grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        inert={!open}
      >
        <div className="overflow-hidden">
          <ul className="relative m-0 ml-[13px] list-none py-1 pl-[13px]">
            {/* the guide line the pages hang off */}
            <span aria-hidden="true" className="absolute bottom-[19px] left-0 top-[19px] w-px bg-white/[0.07] light:bg-black/[0.07]" />
            {items.map(it => {
              const on = it.href === path;
              return (
                <li key={it.href} className="relative">
                  {/* each page's dot on the line */}
                  <span aria-hidden="true" className={`absolute -left-[15px] top-1/2 size-[5px] -translate-y-1/2 rounded-full transition-colors ${on ? "bg-[var(--fabric-text)]" : "bg-white/[0.14] light:bg-black/[0.14]"}`} />
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={`flex h-[30px] items-center rounded-[9px] px-2.5 text-[13.5px] transition-colors ${on ? "bg-[var(--docs-raised)] text-[var(--fabric-text)]" : "text-[var(--fabric-text-mid)] hover:bg-white/[0.03] light:hover:bg-black/[0.03] hover:text-[var(--fabric-text)]"}`}
                  >
                    {it.title}
                    {it.isNew && <Badge size="sm" variant="danger" className="ml-auto">New</Badge>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
