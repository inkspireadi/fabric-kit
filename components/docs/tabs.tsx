"use client";

import * as React from "react";

/** A small segmented tab row; panels are passed in, one per tab. */
export function Tabs({ tabs, children, small = false }: { tabs: string[]; children: React.ReactNode[]; small?: boolean }) {
  const [i, setI] = React.useState(0);
  return (
    <div>
      <div role="tablist" className={`mb-4 inline-flex gap-1 ${small ? "" : "rounded-[calc(34px*var(--fabric-roundness))] bg-[var(--fabric-surface)] p-[3px] shadow-[var(--fabric-edge)]"}`}>
        {tabs.map((t, k) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={i === k}
            onClick={() => setI(k)}
            className={`h-7 rounded-[calc(28px*var(--fabric-roundness))] px-3 text-[12.5px] transition-colors focus-visible:outline-[var(--fabric-focus)] ${
              i === k ? "bg-[var(--fabric-raised)] text-[var(--fabric-text)]" : "text-[var(--fabric-text-dim)] hover:text-[var(--fabric-text)]"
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
