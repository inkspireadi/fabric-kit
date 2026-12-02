import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";
import { CodeBody } from "./code-body";
import { codeUrl } from "@/lib/docs/code";

// highlighting happens at build time (every page is prerendered)
const highlight = (code: string, lang: string) => codeToHtml(code, { lang, themes: { dark: "vesper", light: "github-light" }, defaultColor: false });

/**
 * Highlighted source with a file name and a copy button (rendered on the server).
 * collapseAt: a long file shows this many lines first, with "Show all".
 * file: the source's path in the repo. A long file then ships folded (only the
 * lines on show); the whole of it is fetched when it's opened or copied, so the
 * page stays light to switch to.
 */
export async function CodeBlock({ code, lang = "tsx", title, collapseAt, file }: { code: string; lang?: string; title?: string; collapseAt?: number; file?: string }) {
  const lines = code.replace(/\n$/, "").split("\n");
  const lazy = !!file && collapseAt !== undefined && lines.length > collapseAt + 4;
  const html = await highlight(lazy ? lines.slice(0, collapseAt + 2).join("\n") : code, lang);
  const src = lazy ? codeUrl(file) : undefined;
  return (
    <div className="overflow-hidden rounded-[var(--fabric-radius)] bg-[var(--docs-surface)] shadow-[var(--fabric-edge)] light:shadow-none">
      <div className="flex h-10 items-center justify-between pl-4 pr-1.5 text-[12.5px] text-[var(--fabric-text-dim)]">
        <span className="font-mono">{title ?? lang}</span>
        <CopyButton text={lazy ? undefined : code} src={src} />
      </div>
      <CodeBody html={html} lines={lines.length} collapseAt={collapseAt} src={src} />
    </div>
  );
}
