import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";

// highlighting happens at build time (every page is prerendered)
const highlight = (code: string, lang: string) => codeToHtml(code, { lang, theme: "vesper" });

/** Highlighted source with a file name and a copy button (rendered on the server). */
export async function CodeBlock({ code, lang = "tsx", title, maxHeight }: { code: string; lang?: string; title?: string; maxHeight?: number }) {
  const html = await highlight(code, lang);
  return (
    <div className="overflow-hidden rounded-[var(--fabric-radius)] bg-[var(--fabric-surface)] shadow-[var(--fabric-edge)]">
      <div className="flex h-10 items-center justify-between pl-4 pr-1.5 text-[12.5px] text-[var(--fabric-text-dim)]">
        <span className="font-mono">{title ?? lang}</span>
        <CopyButton text={code} />
      </div>
      <div className="code overflow-auto px-4 pb-4 text-[12.5px] leading-[1.7]" style={maxHeight ? { maxHeight } : undefined} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
