# Porting a Cloth UI component to Fabric Kit

The prototype (`~/Desktop/Fabric Dev`, vanilla HTML/CSS/JS) is the source of truth.
A port is a **carry-over, not a rewrite**: the engine, the CSS and the demo come across
verbatim, and the React component only renders the original markup and starts the
original engine. **Nothing about how it looks, moves or feels may change** — no
effect, timing, size, colour, icon, label or variant. If the port can't match the
original exactly, stop and report why rather than "improving" anything.

Worked example (done, and checked pixel-identical): **Switch** —
`lib/fabricui/switch-engine.js`, `components/fabricui/switch.{tsx,css}`,
`demos/switch-demo.{tsx,css}`, `lib/docs/entries/switch.ts`, `app/preview/switch/page.tsx`.
Read those first.

## Files for a component `<slug>`

| What | Where | How |
|---|---|---|
| Engine | `lib/fabricui/<name>-engine.js` | The original `.js`, plus `import`s and `export`s (below). Never the same name as the component file: `shadcn add` rewrites `@/lib/fabricui/<x>` to `@/components/fabricui/<x>` when both exist, and the installed component then imports itself. |
| Component CSS | `components/fabricui/<slug>.css` | `python3 scripts/scope-css.py --scope fui-<slug> "../Fabric Dev/<x>.css" > components/fabricui/<slug>.css` |
| React component | `components/fabricui/<slug>.tsx` | Renders the original markup; starts the engine with `mount()`. |
| Demo | `demos/<slug>-demo.tsx` (+ `demos/<slug>-demo.css`) | The original page's demo, 1:1. |
| Docs entry | `lib/docs/entries/<slug>.ts` | Like `switch.ts`. |
| Check page | `app/preview/<slug>/page.tsx` | `import Demo from "@/demos/<slug>-demo"; export default function Page() { return <Demo />; }` |

## Engine (`lib/fabricui/*.js`)

- Copy the original file. Change only:
  - `export` the classes/functions; add imports instead of globals:
    `import { ClothDrop, clamp, smooth01 } from "./cloth-drop";`, `import { Dither } from "./dither";`,
    `import { GooKit, ensureGooFilters } from "./goo";` (the original `goo.js` added its filters on load;
    call `ensureGooFilters()` where the engine is set up. Filter ids are now `#fabric-goo` / `#fabric-goo-sm`).
  - Remove the page wiring at the bottom (`window.X = X`, `document.querySelectorAll(...).forEach(new X)`):
    the React component creates the engine for its own element instead.
  - JSDoc the constructor's parameters (`@param {HTMLElement} el`, the options object) so TypeScript is happy.
  - Global theme variables read from JS need the prefix: `getPropertyValue("--text")` → `"--fabric-text"`.
    (Component-local custom properties such as `--knob` stay as they are.)
  - Anything the engine appends **outside** the component's root (to `document.body`) must carry the
    scope classes `fui fui-<slug>` so its CSS applies.
  - If it runs something that never ends on its own (an interval, a perpetual rAF loop, a node
    appended to body later on), add a `destroy()` that stops/removes it. `mount()` calls it.
- Keep every comment and every number. Don't refactor, rename, or reformat.
- An engine used by more than one component lives in one file and is imported by each.

## CSS

- Generate with `scripts/scope-css.py` (it prefixes theme tokens `var(--text)` → `var(--fabric-text)`,
  renames keyframes to `fui-*`, renames the goo filter urls, and scopes each rule's subject to
  `:where(.fui-<slug>, .fui-<slug> *)` — no specificity added). Don't hand-edit the result unless
  you must, and say what and why in your report.
- Put `fui fui-<slug>` on the component's **root element** (next to its original class), like
  `className="fui fui-switch switch"`. `.fui` gives the base (font size, colour, smoothing,
  `.icon`, `.cloth` — see `styles/fabric.css`).
- CSS shared by two components in the original (e.g. `switch.css` on the Popover page, `calendar.css`
  under Date picker): the second component renders the first as a component (`<Switch />`) and lists it
  in its docs entry's `uses`.
- The original `tokens.css` page styles (`.frame`, `.page-head`, `.lib-nav`, `.icon`, `.cloth`) are
  not ported: the docs site provides the page, `.fui` provides `.icon`/`.cloth`.

## React component (`components/fabricui/<slug>.tsx`)

- `"use client"`. Render the original markup as JSX (class → className, for → htmlFor, inline
  `style` strings → objects, SVG attributes camelCased). Same elements, same attributes, same order.
- Start the engine in a layout effect with `mount()` (records the listeners, observers and DOM
  changes it makes while setting up, and undoes them on dispose):
  ```tsx
  const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
  useIsoLayoutEffect(() => {
    const m = mount(() => new Engine(el.current!, { onChange: v => onChange.current?.(v) }));
    return () => m.dispose();
  }, []);
  ```
- It must work under React Strict Mode (set up → dispose → set up again). The dev server runs in
  Strict Mode: test there. Two sets of listeners means a click toggles twice — check for it.
- Don't let React and the engine fight over the same DOM: containers the engine fills or rebuilds
  get no React children; attributes the engine changes aren't re-set by React on a re-render
  (keep callbacks in refs, don't put engine state in React state unless you sync it carefully).
- Props, shadcn-style: `open`/`defaultOpen`/`onOpenChange`, `value`/`defaultValue`/`onValueChange`,
  `checked`/`defaultChecked`/`onCheckedChange`, `className`, `children`. Content that was hard-coded
  on the original page (menu items, options, rows) becomes props/children so people can use their
  own; the demo passes the original's content.
- First paint: what shows before the engine runs (server render, page load) must already look
  like the original's first frame. If the engine builds or positions things at setup, make the
  markup/CSS already match (see `goo-slider.tsx`'s `--p`, `secret-reveal.tsx`'s stand-in).
- TypeScript: explicit prop types, no `any` unless unavoidable. Export the component(s) and the props type.

## Demo (`demos/<slug>-demo.tsx`)

- Reproduce the original page's demo **exactly**: same markup, text, data, icons (copy the inline
  Hugeicons `<svg class="icon">` paths), sizes, and the page's own `<script>` behaviour.
- The page's inline `<style>` (minus `.frame`) → `demos/<slug>-demo.css`, generated with
  `python3 scripts/scope-css.py --scope demo-<slug> <file>`; the demo's root element gets `demo-<slug>`.
- Several variations on the original page (dot tabs) → `Slides` / `Variant` from
  `components/docs/slides.tsx`, same labels, same order (see `demos/button-demo.tsx`).
- Icons: keep them local to the demo file (don't edit `demos/icon.tsx`).

## Docs entry (`lib/docs/entries/<slug>.ts`)

`group` and `title` as in the original side nav; `description` = the original page-head line.
`files` = this component's own files (tsx, css, and its engine if no other component uses it).
`shared` = every `lib/fabricui/*` file it imports, directly or through its engine, that isn't in
`files` (e.g. `mount.js`, `cloth-drop.js`, `dither.js`, `goo.js`). `uses` = slugs of other Fabric Kit
components its files import. `usage` = a short realistic example. `props` = every prop.

## Checking

- Original: `http://localhost:5178/<page>.html`. Port: `http://localhost:3001/preview/<slug>`
  (`next dev`, Strict Mode). Both servers are already running — don't start, stop or restart them,
  and don't run `next build`, `npm run build`, `npm run registry` or touch `.next`.
- Tools (run from `$REC` = the scratchpad `rec/` folder, which has puppeteer):
  - `node shot.js <url> <out.png> [cssSelector] [waitMs]` — 1400×900 @2x screenshot (cropped to the
    selector), prints page errors.
  - `node cmp.js <orig.png> <port.png> <out.png>` — original | port | diff, prints % differing pixels.
  Aim for 0% at rest; look at the image. For anything that moves (cloth, goo, dither), drive the same
  interaction in both with a small puppeteer script and compare frames mid-motion and after.
  Check every variant slide.
- `npx tsc --noEmit` and `npx eslint <your files>` clean.

## Don't edit (shared)

`lib/docs/index.ts`, `demos/index.ts`, `lib/docs.ts`, `components/docs/*`, `app/*` (except your own
`app/preview/<slug>/`), `styles/fabric.css`, `scripts/*`, and `lib/fabricui/{cloth-drop,dither,goo,mount,veil,switch-engine}.js`.
If one of them needs a change, don't make it: put the exact change in your report.
