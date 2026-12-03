import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Library", links: [["Components", "/docs/button"], ["Installation", "/docs/installation"], ["Docs", "/docs/installation"]] },
  { title: "Company", links: [["Privacy", "/privacy"], ["Terms", "/terms"]] },
  { title: "Contact", links: [["Email", "mailto:hello@fabrickit.org"], ["X", "https://x.com/AdityaSur11"]] },
];

/** The end of the page: the mark and a line, the links, and the small print. */
export function Footer() {
  const link = "text-[13.5px] text-[var(--fabric-text-mid)] transition-colors hover:text-[var(--fabric-text)]";
  return (
    <footer>
      <div data-reveal="up" className="mx-auto flex max-w-[1400px] justify-between gap-12 px-6 pb-10 pt-16 max-md:flex-col">
        <div className="max-w-[280px]">
          <Link href="/" className="flex items-center gap-[5px] text-[15px] font-medium text-[var(--fabric-text)]">
            <BrandMark size={20} />
            Fabric Kit
          </Link>
          <p className="mb-0 mt-4 text-[13.5px] leading-[1.55] text-[var(--fabric-text-dim)]">
            Components that move like real material. Free to use, yours to change.
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-16 max-sm:gap-10">
          {COLS.map(c => (
            <div key={c.title}>
              <p className="m-0 mb-4 text-[12.5px] text-[var(--fabric-text-faint)]">{c.title}</p>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    {href.startsWith("http")
                      ? <a className={link} href={href} target="_blank" rel="noreferrer">{label}</a>
                      : href.startsWith("mailto:")
                      ? <a className={link} href={href}>{label}</a>
                      : <Link className={link} href={href}>{label}</Link>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mx-auto flex max-w-[1400px] justify-between border-t border-white/[0.05] light:border-[#ededed] px-6 pb-8 pt-6 text-[12.5px] text-[var(--fabric-text-faint)]">
        <span>© {new Date().getFullYear()} Fabric Kit</span>
        <span>Fabric, dither and goo.</span>
      </div>
    </footer>
  );
}
