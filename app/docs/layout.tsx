import { docs } from "@/lib/docs";
import { Sidebar, type NavGroup } from "@/components/docs/sidebar";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const order = ["Inputs", "Overlays", "Navigation", "Display"];
  const groups: NavGroup[] = order
    .map(label => ({ label, items: docs.filter(d => d.group === label).map(d => ({ slug: d.slug, title: d.title })) }))
    .filter(g => g.items.length);
  return (
    <>
      <Sidebar groups={groups} />
      <main className="ml-[216px] min-h-screen px-10 py-10">
        <div className="mx-auto max-w-[880px]">{children}</div>
      </main>
    </>
  );
}
