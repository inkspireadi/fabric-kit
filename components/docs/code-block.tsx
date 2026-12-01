import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";
import { CodeBody } from "./code-body";

// highlighting happens at build time (every page is prerendered)
const highlight = (code: string, lang: string) => codeToHtml(code, { lang, theme: "vesper" });

/**
 * Highlighted source with a file name and a copy button (rendered on the server).
 * collapseAt: a long file shows this many lines first, with "Show all".
 */
export async function CodeBlock({ code, lang = "tsx", title, collapseAt }: { code: string; lang?: string; title?: string; collapseAt?: number }) {
  const html = await highlight(code, lang);
  return (
    <div className="overflow-hidden rounded-[var(--fabric-radius)] bg-[var(--fabric-surface)] shadow-[var(--fabric-edge)]">
      <div className="flex h-10 items-center justify-between pl-4 pr-1.5 text-[12.5px] text-[var(--fabric-text-dim)]">
        <span className="font-mono">{title ?? lang}</span>
        <CopyButton text={code} />
      </div>
      <CodeBody html={html} lines={code.replace(/\n$/, "").split("\n").length} collapseAt={collapseAt} />
    </div>
  );
}
