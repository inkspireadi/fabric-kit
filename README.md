# Fabric Kit

Components made of cloth, goo and dither, distributed like shadcn/ui: people copy
them into their project with the shadcn CLI and own the code from then on.

## How it fits together

| Where | What |
| --- | --- |
| `components/fabricui/*` | The components (React, TSX) and their CSS (`fui-` classes). This is what gets installed. |
| `lib/fabricui/*` | The engines: `goo.js`, `dither.js` (shared), and each effect's motion (`goo-slider-engine.js`, `veil.js`). Framework-free. |
| `styles/fabric.css` | The theme: every token as a `--fabric-*` variable. Installed as the `theme` registry item. |
| `lib/docs.ts` | One entry per component: title, description, its files, the shared engines it uses, usage, props. Drives the docs pages **and** the registry. |
| `demos/*` | The live preview shown on each docs page. |
| `scripts/build-registry.mjs` | Writes `registry.json` from `lib/docs.ts`, then `shadcn build` → `public/r/<name>.json`. |

## Commands

```bash
npm run dev        # the docs site at http://localhost:3000
npm run registry   # rebuild public/r/*.json
npm run build      # registry + production build
```

`NEXT_PUBLIC_SITE_URL` sets the address the registry and install commands point at
(default `https://fabrickit.org`; set it to `http://localhost:3000` to test installs locally).

## Adding a component

1. Put the component in `components/fabricui/` (and its engine, if any, in `lib/fabricui/`).
2. Add an entry to `lib/docs.ts`.
3. Add a demo in `demos/` and register it in `demos/index.ts`.
4. `npm run registry`.

## Installing (what users do)

```bash
npx shadcn@latest add <site>/r/theme.json        # once
npx shadcn@latest add <site>/r/goo-slider.json
```

Or, with `"registries": { "@fabrickit": "<site>/r/{name}.json" }` in their
`components.json`: `npx shadcn@latest add @fabrickit/goo-slider`.

## License

MIT. See [LICENSE](LICENSE).
