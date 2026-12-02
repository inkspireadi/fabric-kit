/** Where the site keeps its theme ("light" or "dark") between visits. */
export const THEME_KEY = "fui-theme";

/** Set before the first paint (in the root layout), so a light page never flashes dark. */
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
