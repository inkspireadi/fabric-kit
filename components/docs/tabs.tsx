"use client";

import * as React from "react";

/** A tab row; panels are passed in, one per tab. The main row is segmented
 *  (its choice black in light mode); a `small` row is plain labels with the
 *  chosen one underlined, so the two never compete. */
export function Tabs({ tabs, children, small = false }: { tabs: string[]; children: React.ReactNode[]; small?: boolean }) {
  const [i, setI] = React.useState(0);
  return (
    <div>
      <div role="tablist" className={`mb-4 inline-flex ${small ? "gap-5" : "gap-1 rounded-[calc(34px*var(--fabric-roundness))] bg-[var(--docs-surface)] p-[3px] shadow-[var(--fabric-edge)]"}`}>
        {tabs.map((t, k) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={i === k}
            onClick={() => setI(k)}
            className={small
              // a small row: plain labels, the chosen one underlined
              ? `relative h-7 text-[12.5px] transition-colors focus-visible:outline-[var(--fabric-focus)] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:rounded-full after:bg-[var(--fabric-text)] after:transition-opacity after:duration-200 ${
                  i === k ? "text-[var(--fabric-text)] after:opacity-100" : "text-[var(--fabric-text-dim)] light:text-[var(--fabric-text-mid)] after:opacity-0 hover:text-[var(--fabric-text)]"
                }`
              : `h-7 rounded-[calc(28px*var(--fabric-roundness))] px-3 text-[12.5px] transition-colors focus-visible:outline-[var(--fabric-focus)] ${
                  i === k ? "bg-[var(--fabric-raised)] text-[var(--fabric-text)] light:bg-[var(--fabric-text)] light:text-[var(--fabric-page)]" : "text-[var(--fabric-text-dim)] light:text-[var(--fabric-text-mid)] hover:text-[var(--fabric-text)]"
                }`}
          >
            {t}
          </button>
        ))}
      </div>
      {children.map((c, k) => (
        <div key={k} role="tabpanel" hidden={i !== k}>{c}</div>
      ))}
    </div>
  );
}
