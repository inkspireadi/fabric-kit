"use client";

import * as React from "react";

/**
 * Copies `text`, or, for a long file that was sent folded, the whole file from
 * `src` (fetched as it's copied: handed to the clipboard as a promise, so it
 * still counts as the click that asked for it, in Safari too).
 */
export function CopyButton({ text, src, className = "" }: { text?: string; src?: string; className?: string }) {
  const [done, setDone] = React.useState(false);
  const copy = async () => {
    try {
      if (text !== undefined) await navigator.clipboard?.writeText(text);
      else if (src) {
        const blob = fetch(src).then(r => r.json()).then((d: { code: string }) => new Blob([d.code], { type: "text/plain" }));
        if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
        else await navigator.clipboard?.writeText(await (await blob).text());
      }
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } catch { /* the clipboard said no: leave the icon as it was */ }
  };
  return (
    <button
      type="button"
      aria-label={done ? "Copied" : "Copy"}
      onClick={copy}
      className={`grid size-7 place-items-center rounded-[calc(28px*var(--fabric-roundness))] text-[var(--fabric-icon)] transition-colors hover:bg-[var(--fabric-raised)] hover:text-[var(--fabric-text)] focus-visible:outline-[var(--fabric-focus)] ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-[15px]" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {done ? (
          <path d="M5 14L8.5 17.5L19 6.5" />
        ) : (
          <>
            <path d="M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z" />
            <path d="M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5" />
          </>
        )}
      </svg>
    </button>
  );
}
