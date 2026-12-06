import { docs } from "@/lib/docs";
import { Sidebar, type NavGroup } from "@/components/docs/sidebar";
import { ThemeToggle } from "@/components/docs/theme-toggle";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const order = ["Inputs", "Overlays", "Navigation", "Display", "Backgrounds", "Orbs"];
  const groups: NavGroup[] = order
    .map(label => ({ label, items: docs.filter(d => d.group === label).map(d => ({ slug: d.slug, title: d.title, isNew: d.isNew })) }))
    .filter(g => g.items.length);
  return (
    <>
      <Sidebar groups={groups} />
      <main className="relative ml-[216px] min-h-screen px-10 py-10 max-[900px]:ml-0 max-[900px]:px-5 max-[900px]:pt-[88px]">
        {/* the theme toggle: top right of the page, level with the logo */}
        <div className="absolute right-6 top-6 z-10 max-[900px]:hidden"><ThemeToggle /></div>
        <div className="mx-auto max-w-[880px] has-[.docs-wide]:max-w-[1240px]">{children}</div>
      </main>
    </>
  );
}
