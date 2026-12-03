"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";

export type NavGroup = { label: string; items: { slug: string; title: string }[] };

const KEY = "fui-docs-closed";   // the groups someone closed, remembered between visits

// that list, kept in localStorage and shared with anything showing it
const listeners = new Set<() => void>();
const store = {
  subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  get: () => { try { return localStorage.getItem(KEY) || "[]"; } catch { return "[]"; } },
  set(list: string[]) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} listeners.forEach(fn => fn()); },
};
const parse = (s: string): string[] => { try { const v = JSON.parse(s); return Array.isArray(v) ? v : []; } catch { return []; } };

/**
 * The docs sidebar: each group folds open and closed under its name, its
 * pages hanging off a thin guide line, one dot per page. Every group starts
 * open; the ones you close stay closed between visits, and arriving on a page
 * opens its group.
 */
export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  const all: { label: string; items: { href: string; title: string }[] }[] = [
    { label: "Get started", items: [{ href: "/docs", title: "Highlights" }, { href: "/docs/installation", title: "Installation" }] },
    ...groups.map(g => ({ label: g.label, items: g.items.map(it => ({ href: `/docs/${it.slug}`, title: it.title })) })),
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

  return (
    <nav aria-label="Components" data-lenis-prevent className="fixed inset-y-0 left-0 w-[216px] overflow-y-auto overscroll-contain border-r border-white/[0.05] light:border-black/[0.06] px-5 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="mb-[22px] flex h-7 items-center">
        <Link href="/docs" className="ml-2 flex items-center gap-[5px] text-[14px] font-medium text-[var(--fabric-text)]">
          <BrandMark size={18} />
          Fabric Kit
        </Link>
      </div>
      <div className="flex flex-col gap-3">
        {all.map(g => <Group key={g.label} label={g.label} items={g.items} path={path} open={!closed.includes(g.label)} onToggle={() => toggle(g.label)} />)}
      </div>
    </nav>
  );
}

function Group({ label, items, path, open, onToggle }: { label: string; items: { href: string; title: string }[]; path: string; open: boolean; onToggle: () => void }) {
  const id = React.useId();
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className="group flex h-8 w-full items-center justify-between rounded-[9px] px-2 text-[13px] text-[var(--fabric-text-dim)] transition-colors hover:text-[var(--fabric-text-mid)] focus-visible:outline-[var(--fabric-focus)]"
      >
        {label}
        <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-[14px] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${open ? "" : "-rotate-90"}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
        </svg>
      </button>
      {/* folds on a grid row, so it opens to exactly its height */}
      <div
        id={id}
        className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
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
