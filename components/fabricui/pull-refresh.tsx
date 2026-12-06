"use client";

import * as React from "react";
import { mount } from "@/lib/fabricui/mount";
import { PullToRefresh as PullEngine } from "@/lib/fabricui/pull-refresh-engine";
import "./pull-refresh.css";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export type PullToRefreshHandle = {
  /** Refresh as if it were pulled: it opens over the spinner, calls onRefresh, and closes. */
  refresh: () => void;
};

export type PullToRefreshLabels = {
  /** While it's pulled short of the line. */
  pull?: string;
  /** Past the line. */
  release?: string;
  /** While onRefresh runs. */
  refreshing?: string;
  /** Once it's done, as it closes. */
  done?: string;
};

export type PullToRefreshProps = {
  /** The list (or anything that scrolls). */
  children: React.ReactNode;
  /** Called when it's pulled past the line and let go. It stays open over the spinner until the promise settles. */
  onRefresh?: () => Promise<unknown> | void;
  /** How far to pull before letting go refreshes, px. Default 72. */
  threshold?: number;
  labels?: PullToRefreshLabels;
  /** A tick on phones that can (Android) as it passes the line. Default true. */
  haptics?: boolean;
  /** Its size: 380 × 336 by default. */
  className?: string;
  ref?: React.Ref<PullToRefreshHandle>;
};

/**
 * Pull to refresh, in cloth. At the top of the list, pull it down (drag it,
 * or with a finger; scrolling only scrolls) and the list is a sheet of cloth in your hand:
 * its top edge dips to your finger and folds fan out from it. Let go past the
 * line and it springs back, hangs open over a spinner while onRefresh runs,
 * then slides shut.
 */
export function PullToRefresh({ children, onRefresh, threshold = 72, labels, haptics = true, className, ref }: PullToRefreshProps) {
  const el = React.useRef<HTMLDivElement>(null);
  const engine = React.useRef<PullEngine | null>(null);
  const cb = React.useRef(onRefresh);
  useIsoLayoutEffect(() => { cb.current = onRefresh; });

  useIsoLayoutEffect(() => {
    const m = mount(() => new PullEngine(el.current!, { onRefresh: () => cb.current?.() }));
    engine.current = m.instance;
    return () => { m.dispose(); engine.current = null; };
  }, []);

  const { pull, release, refreshing, done } = labels ?? {};
  useIsoLayoutEffect(() => {
    engine.current?.set({ threshold, haptics, labels: { pull, release, refreshing, done } });
  }, [threshold, haptics, pull, release, refreshing, done]);

  React.useImperativeHandle(ref, () => ({ refresh: () => engine.current?.refresh() }), []);

  return (
    <div ref={el} className={["fui fui-pull-refresh ptr", className].filter(Boolean).join(" ")} data-no-swipe="">
      <div className="ptr-status" role="status" aria-live="polite">
        <svg className="ptr-ring" viewBox="0 0 18 18" aria-hidden="true"><circle className="ptr-track" cx="9" cy="9" r="7" /><circle className="ptr-arc" cx="9" cy="9" r="7" /></svg>
        <svg className="ptr-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14L8.5 17.5L19 6.5" /></svg>
        <span className="ptr-label" />
      </div>
      <div className="ptr-scroll">
        <div className="ptr-content">{children}</div>
      </div>
      <canvas className="ptr-canvas" aria-hidden="true" />
    </div>
  );
}
