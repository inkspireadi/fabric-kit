"use client";

import * as React from "react";

/** The canvas: the live component, centred on its own black (--fabric-page). */
export function Preview({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-[460px] overflow-hidden rounded-[20px] bg-[var(--fabric-page)]">
      <div className="relative grid flex-1 place-items-center p-10">{children}</div>
    </div>
  );
}
