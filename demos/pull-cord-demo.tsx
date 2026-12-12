"use client";

import { PullCord } from "@/components/fabricui/pull-cord";
import { useSiteTheme } from "@/components/docs/theme-toggle";

/** The cord hangs from the top of the canvas and switches the site's theme. */
export default function PullCordDemo() {
  const [theme, setTheme] = useSiteTheme();
  const light = theme === "light";
  return (
    <>
      <div className="absolute inset-x-0 top-0 flex justify-center">
        <PullCord length={170} label="Light mode" checked={light} onCheckedChange={on => setTheme(on ? "light" : "dark")} />
      </div>
      <p className="absolute inset-x-0 bottom-9 m-0 text-center text-[13px] text-[var(--fabric-text-dim)]">
        {light ? "Pull for dark" : "Pull for light"}
      </p>
    </>
  );
}
