"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavGroup = { label: string; items: { slug: string; title: string }[] };

export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Components" className="fixed inset-y-0 left-0 w-[216px] overflow-y-auto px-7 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Link href="/docs/installation" className="mb-[30px] flex items-center gap-[9px] text-[14px] font-medium text-[var(--fabric-text)]">
        <span className="size-5 rounded-[6px] bg-[var(--fabric-text)]" aria-hidden="true" />
        Fabric UI
      </Link>
      <div className="mb-[26px] flex flex-col gap-[3px]">
        <p className="mb-1.5 text-[12.5px] text-[var(--fabric-text-dim)]">Get started</p>
        <NavLink href="/docs/installation" on={path === "/docs/installation"}>Installation</NavLink>
      </div>
      {groups.map(g => (
        <div key={g.label} className="mb-[26px] flex flex-col gap-[3px]">
          <p className="mb-1.5 text-[12.5px] text-[var(--fabric-text-dim)]">{g.label}</p>
          {g.items.map(it => (
            <NavLink key={it.slug} href={`/docs/${it.slug}`} on={path === `/docs/${it.slug}`}>{it.title}</NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

function NavLink({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`flex items-center gap-[7px] self-start leading-[23px] transition-colors ${on ? "text-[var(--fabric-text)]" : "text-[var(--fabric-text-mid)] hover:text-[var(--fabric-text)]"}`}
    >
      {children}
      {/* the current page: a small dot after its name */}
      {on && <span className="size-[5px] rounded-full bg-current" aria-hidden="true" />}
    </Link>
  );
}
