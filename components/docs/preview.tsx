import * as React from "react";

/** The components drawn for light mode so far; the rest keep their dark preview. */
export const LIGHT_READY = new Set(["button", "switch", "input", "checkbox", "textarea", "calendar", "date-picker", "select", "combobox", "radio", "goo-slider", "dropzone", "hold-to-delete", "dialog", "sheet", "drawer", "popover", "tooltip", "toast", "dropdown", "context-menu", "command", "tabs", "scrubber", "accordion", "avatar", "badge", "skeleton", "progress", "data-table", "chart", "sortable", "map", "id-card", "secret-reveal", "moon", "ripple", "drape", "signature", "gradient", "zipper", "card-stack", "pull-refresh", "folder", "pull-cord", "globe", "route-map", "marble", "iso-room"]);

/** Components that need a taller canvas. */
export const TALL = new Set(["globe", "route-map", "marble", "iso-room"]);

/** Components that fill the canvas edge to edge: the frame is their edge. */
export const BLEED = new Set(["marble"]);

/**
 * The canvas: the live component, centred on its own page colour (--fabric-page).
 * `dark` keeps it dark whatever the docs' theme (for components not made for light yet).
 */
export function Preview({ children, dark, tall, bleed }: { children: React.ReactNode; dark?: boolean; tall?: boolean; bleed?: boolean }) {
  return (
    <div data-theme={dark ? "dark" : undefined} className={`relative flex ${tall ? "min-h-[560px]" : "min-h-[460px]"} overflow-hidden rounded-[20px] bg-[var(--fabric-page)] text-[var(--fabric-text)] ${dark ? "" : "light:shadow-[inset_0_0_0_1px_#ededed]"}`}>
      <div className={`relative grid flex-1 place-items-center ${bleed ? "" : "p-10"}`}>{children}</div>
    </div>
  );
}
