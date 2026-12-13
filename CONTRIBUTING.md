# Contributing to Fabric Kit

Thanks for helping. Fabric Kit is small and opinionated. Every component is copied into someone else's project, so
the code has to be easy to read, it has to clean up after itself, and it has to feel right. This guide covers what
that means in practice.

- [Ways to help](#ways-to-help)
- [Setting up](#setting-up)
- [How the repo fits together](#how-the-repo-fits-together)
- [The three effects: fabric, dither and goo](#the-three-effects-fabric-dither-and-goo)
- [Fixing a bug or polishing a component](#fixing-a-bug-or-polishing-a-component)
- [Adding a component](#adding-a-component)
- [The rules every component follows](#the-rules-every-component-follows)
- [Demos and the docs site](#demos-and-the-docs-site)
- [Before you open a pull request](#before-you-open-a-pull-request)
- [Commits and pull requests](#commits-and-pull-requests)

## Ways to help

- **Report a bug.** [Open an issue](https://github.com/inkspireadi/fabric-kit/issues/new/choose) with the component,
  your browser and device, and what you expected to happen. A screen recording helps a lot with motion bugs.
- **Fix a bug.** Small fixes can go straight to a pull request.
- **Suggest or build a component.** Open an issue first and describe how it looks and moves. A new component is a lot
  of work to review, so agree on the idea before you build it.
- **Improve the docs.** Typos, unclear props and broken snippets are all worth fixing.

For a security problem, email [hello@fabrickit.org](mailto:hello@fabrickit.org) instead of opening a public issue.

## Setting up

You need Node 20 or newer and npm.

```bash
git clone https://github.com/inkspireadi/fabric-kit.git
cd fabric-kit
npm install
npm run dev        # the site and docs at http://localhost:3000
```

Other scripts:

```bash
npm run lint       # eslint
npx tsc --noEmit   # type check
npm run registry   # rebuild the installable files in public/r
npm run build      # registry + production build
```

## How the repo fits together

| Where | What |
| --- | --- |
| `components/fabricui/` | The components: `<slug>.tsx` and `<slug>.css`. This is what gets installed. |
| `lib/fabricui/` | The engines behind the motion (`<name>-engine.js`), plus shared ones like `goo.js`, `dither.js` and `mount.js`. Plain JavaScript, no framework. |
| `styles/fabric.css` | The theme: every colour, radius and curve as a `--fabric-*` variable. |
| `lib/docs/entries/` | One entry per component: title, group, description, files, usage and props. Drives the docs page and the registry. |
| `demos/` | The live preview on each docs page, registered in `demos/index.ts`. |
| `scripts/build-registry.mjs` | Writes `registry.json` and the engines' `.d.ts` files, then runs `shadcn build` into `public/r/`. |
| `app/`, `components/docs/`, `components/landing/` | The website. |

## The three effects: fabric, dither and goo

Fabric Kit is built on three effects. A new component should feel like it belongs with them, and when it uses one, it
should reuse the shared engine instead of making its own version. That way a fold, a dot or a drop of goo looks and moves the
same in every component.

### Fabric

Things behave like real cloth: they hang, drop, stretch, fold and settle under gravity. The motion comes from a
physical simulation (springs and constraints stepped every frame), not keyframes, so it can be grabbed, interrupted
and thrown.

| Engine | What it does | Used by |
| --- | --- | --- |
| `cloth-drop.js` (`ClothDrop`) | The library's open and close. The panel falls as a WebGL cloth textured with its own real HTML, catches, stretches, sways and hands off to the live panel. Closing is a plain collapse. | Most of the library: menus, dialogs, sheets, popovers, selects, tabs, toasts, the accordion and more |
| `cloth-sheet.js` (`ClothSheet`) | A small sheet of sheer knit cloth on a canvas. | Hold to delete, Hold button, Signature, Zipper |
| `veil.js` (`Veil`) | A sheer veil laid over something and whipped off. | Secret Reveal |

- Anything that opens or drops down uses `ClothDrop`. Read the markup it expects at the top of `cloth-drop.js`.
- The cloth's colour and how dark its folds get come from `--fabric-cloth` and `--fabric-fold-shade`, so they follow
  the theme. Don't hard-code them.
- A cloth at rest is flat and has no shading, so the hand-off between the cloth and the real element can't be seen.
  Keep it that way.

### Dither

Shading is drawn in 1-bit dots, not gradients: fold shadows, sheen, shimmer, weaves, chart fills and the orbs.
`dither.js` holds the one pattern they all use, a 4×4 ordered (Bayer) matrix, so the dots line up across components
and read as one texture.

- Use `Dither.at(x, y)` on a 2D canvas and `Dither.GLSL` (`bayer4`) in shaders. Never bring in another pattern, noise
  or a different matrix size.
- Dither on whole pixels so the dots stay crisp. Don't scale a dithered canvas with CSS.
- Keep it subtle: it's texture and shade, not decoration.

### Goo

Liquid things flow into each other. `goo.js` has two parts:

- **The filters.** `ensureGooFilters()` adds `url(#fabric-goo)` and `url(#fabric-goo-sm)` (for small parts) to the page
  once. They blur, then cut the alpha hard, so shapes that touch merge into one drop.
- **The springs.** `GooKit` steps damped springs (`spring`, `still`) and runs a frame loop only while something is moving
  (`loop`, with `owner.kick()` to start it). It also turns slider keys into values (`key`) and checks for reduced
  motion (`reduced`).

Use these springs for anything that moves, liquid or not, instead of adding an animation library. Use the CSS curves in
`styles/fabric.css` (`--fabric-ease-out`, `--fabric-ease-spring` and the rest) for the small CSS transitions.

### Making it feel real

- **Physics over timelines.** Motion comes from springs and simulation, so it reacts to how fast you drag, can be caught
  mid-flight and settles naturally.
- **Follow the pointer one to one** while it's held, and carry its speed into the release.
- **Stop when it settles.** The frame loop ends once everything is still, and starts again on the next input.
- **Reduced motion** skips the simulation and goes straight to the end state.
- **Small details count.** A click sound, a slight stretch, a sway after a stop. Add them where they make it feel
  physical, never in a way that makes it slower to use.

## Fixing a bug or polishing a component

1. Find the component in `components/fabricui/` and its engine in `lib/fabricui/`.
2. Make the smallest change that fixes it. Keep the existing comments and naming, and don't reformat code you aren't
   changing.
3. Check the component on its docs page (`http://localhost:3000/docs/<slug>`) in **both** light and dark, with a mouse,
   on a touch screen (or your browser's device mode) and with the keyboard.
4. If you changed an engine's options or an entry, run `npm run registry` and commit the files it changes.

Motion changes are reviewed by feel, so describe what changed in the pull request and attach a short recording, before
and after.

## Adding a component

Open an issue first. Once the idea is agreed:

1. **Engine** (if it moves): `lib/fabricui/<name>-engine.js`. Plain JavaScript with JSDoc on the constructor and its
   options, so the registry build can generate types. The engine file must **not** share a name with the component
   file: `shadcn add` would rewrite the import and the installed component would import itself.
2. **Component**: `components/fabricui/<slug>.tsx` and `<slug>.css`. The `.tsx` renders the markup and starts the
   engine with `mount()` from `lib/fabricui/mount.js`. `components/fabricui/switch.tsx` and `pull-cord.tsx` are good
   examples to copy from.
3. **Docs entry**: `lib/docs/entries/<slug>.ts`, then add it to `lib/docs/index.ts`. List every installed file in
   `files`, shared engines in `shared`, other Fabric Kit components it renders in `uses`, and npm packages in
   `dependencies`. The `usage` snippet must build as-is in a fresh Next.js app.
4. **Demo**: `demos/<slug>-demo.tsx`, registered in `demos/index.ts`.
5. **Light mode**: once it looks right in light, add the slug to `LIGHT_READY` in `components/docs/preview.tsx`.
6. **Counts**: bump `COUNT` in `lib/seo.ts` by the number of demo slides you added, and update the component table and
   count line in `README.md`.
7. Run `npm run registry` and commit the generated files (`registry.json`, `public/r/`, the new `.d.ts`).

## The rules every component follows

**Code people will own.** Users copy this code into their project and read it. Write it plainly, name things for what
they are, and comment the *why* (a magic number, a workaround), not the *what*. Avoid new npm dependencies; if one is
truly needed, list it in the entry's `dependencies`.

**Styles stay scoped.**
- The root element carries `fui fui-<slug>` next to its own class, for example `className="fui fui-switch switch"`.
- Every rule is scoped as `:where(.fui-<slug>, .fui-<slug> *)` so it adds no specificity and never leaks.
- Colours, radii, fonts and curves come from `--fabric-*` variables. Keyframes are named `fui-*`.
- Anything the engine adds outside the root (to `document.body`) carries `fui fui-<slug>` too.

**Light and dark.** Dark is the default; `data-theme="light"` on any ancestor switches it. Light mode is flat: white
surfaces, light borders where needed, no drop shadows. Canvas effects have to follow the theme as well.

**Cleans up after itself.** `mount()` undoes listeners, observers and DOM changes made during setup. Anything that
keeps running on its own (an interval, an endless animation loop, a node added later) needs a `destroy()` that stops
it. Components must survive React Strict Mode mounting them twice.

**Accessible.**
- Use the right element and role (`button`, `role="switch"` with `aria-checked`, and so on) and give it a label.
- Everything you can do with a pointer, you can do with the keyboard. Focus shows with `outline: var(--fabric-focus)`.
- Respect `prefers-reduced-motion`: the component still works and changes state, it just doesn't animate.
- Works with touch as well as a mouse. Hover-only behaviour is a bonus, never the only way in.

**Fast.** Animate transforms and opacity where you can, stop animation loops when nothing is moving, and don't read
layout every frame. Test on a phone or a throttled CPU.

**Controlled and uncontrolled.** Inputs take `value`/`checked` with an `on…Change` callback, and a `default…` for
uncontrolled use, the same way the built-in components do.

## Demos and the docs site

- **One component per demo.** Variants go in `<Slides>` (`components/docs/slides.tsx`) as dot tabs, never side by side
  on one screen.
- **No stage.** The component sits straight on the canvas: no background panels, frames or drop shadows behind it.
- **The site uses its own components.** Buttons, badges and the like in demos and pages are Fabric Kit components, not
  hand-made look-alikes.
- **Writing.** Descriptions and prop docs are short, plain sentences that say what it does and how it feels. Look at
  the existing entries for the tone.

## Before you open a pull request

- [ ] `npm run lint` passes
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` passes
- [ ] `npm run registry` was run and its changes are committed
- [ ] Checked in light and dark, with mouse, touch and keyboard, and with reduced motion on
- [ ] No console errors or warnings on the docs page

To test an install against your local copy, run `NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run registry`, start
the dev server and `npx shadcn@latest add http://localhost:3000/r/<slug>.json` in a fresh app. Run `npm run registry`
again without the variable before you commit, so the registry points at fabrickit.org.

## Commits and pull requests

- Branch from `main` and keep each pull request to one fix or one component.
- Write commit messages as a short sentence about what changed, starting with the component:
  `Folder: white fabric in light mode`, or `Add Pull cord: a switch on a cord, pulled until it clicks`.
- In the pull request, say what changed and why, link the issue, and add a recording for anything visual.
- Don't commit `.env*` files, local recording pages or other one-off scratch work.

By contributing, you agree that your work is released under the project's [MIT License](LICENSE).
