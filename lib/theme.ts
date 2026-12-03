/** Where the site keeps its theme ("light" or "dark") between visits. */
export const THEME_KEY = "fui-theme";

/** Where the docs sidebar keeps the groups someone closed. */
export const DOCS_CLOSED_KEY = "fui-docs-closed";

/** A sidebar group's name as a token: "Get started" → "get-started". */
export const groupToken = (label: string) => label.toLowerCase().replace(/\s+/g, "-");

/**
 * Set before the first paint (in the root layout), so a light page never flashes dark,
 * and the docs sidebar's closed groups never show open first (html[data-docs-closed]).
 */
export const themeScript = `try{var d=document.documentElement;if(localStorage.getItem("${THEME_KEY}")==="light")d.dataset.theme="light";var c=JSON.parse(localStorage.getItem("${DOCS_CLOSED_KEY}")||"[]");if(c.length)d.dataset.docsClosed=c.map(function(l){return String(l).toLowerCase().replace(/\\s+/g,"-")}).join(" ")}catch(e){}`;
