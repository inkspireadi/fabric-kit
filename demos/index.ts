import dynamic from "next/dynamic";

// the live preview for each component (client only: they draw and move)
export const demos = {
  "accordion": dynamic(() => import("./accordion-demo")),
  "button": dynamic(() => import("./button-demo")),
  "calendar": dynamic(() => import("./calendar-demo")),
  "chart": dynamic(() => import("./chart-demo")),
  "command": dynamic(() => import("./command-demo")),
  "context-menu": dynamic(() => import("./context-menu-demo")),
  "date-picker": dynamic(() => import("./date-picker-demo")),
  "dialog": dynamic(() => import("./dialog-demo")),
  "dropdown": dynamic(() => import("./dropdown-demo")),
  "goo-slider": dynamic(() => import("./goo-slider-demo")),
  "hold-to-delete": dynamic(() => import("./hold-to-delete-demo")),
  "input": dynamic(() => import("./input-demo")),
  "map": dynamic(() => import("./map-demo")),
  "secret-reveal": dynamic(() => import("./secret-reveal-demo")),
  "select": dynamic(() => import("./select-demo")),
  "sortable": dynamic(() => import("./sortable-demo")),
  "switch": dynamic(() => import("./switch-demo")),
  "textarea": dynamic(() => import("./textarea-demo")),
  "toast": dynamic(() => import("./toast-demo")),
} as const;
