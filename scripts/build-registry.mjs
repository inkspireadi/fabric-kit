// Writes registry.json from the docs list, then `shadcn build` turns it into
// public/r/<name>.json — what `npx shadcn add <url>` downloads.
// SITE_URL (default https://fabrickit.org; set it to http://localhost:3000 to test installs locally) is where the registry is served from.
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdtempSync, rmSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { execSync } from "node:child_process";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fabrickit.org";
const url = name => `${SITE}/r/${name}.json`;

// the docs entries (lib/docs/entries/*.ts; Node strips their types)
const dir = "lib/docs/entries";
const docs = [];
for (const f of readdirSync(dir).filter(f => f.endsWith(".ts")).sort()) {
  docs.push((await import(pathToFileURL(`${dir}/${f}`).href)).default);
}

// The engines are plain JavaScript. A TypeScript project that doesn't allow
// JS (Vite's default) can't import them without declarations, so each gets
// its .d.ts, made from its JSDoc here and installed beside it.
const ENGINES = "lib/fabricui";
{
  const out = mkdtempSync(join(tmpdir(), "fabric-dts-"));
  const js = readdirSync(ENGINES).filter(f => f.endsWith(".js")).map(f => `${ENGINES}/${f}`);
  execSync(`npx tsc ${js.join(" ")} --allowJs --declaration --emitDeclarationOnly --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --lib es2022,dom,dom.iterable --outDir ${out}`, { stdio: "inherit" });
  // marked as made, not written, and left alone by linters (here and in the projects they're installed into)
  for (const f of readdirSync(out)) {
    const dts = readFileSync(join(out, f), "utf8");
    const head = `// Types for ${f.replace(/\.d\.ts$/, ".js")}, made from its JSDoc by Fabric Kit's registry build.\n` +
      (/\bany\b/.test(dts) ? "/* eslint-disable */\n" : "");
    writeFileSync(`${ENGINES}/${f}`, head + dts);
  }
  rmSync(out, { recursive: true, force: true });
  // a declaration whose engine is gone goes too
  for (const f of readdirSync(ENGINES)) if (f.endsWith(".d.ts") && !existsSync(`${ENGINES}/${f.replace(/\.d\.ts$/, ".js")}`)) unlinkSync(`${ENGINES}/${f}`);
}

const fileEntry = path => ({
  path,
  type: path.startsWith("lib/") ? "registry:lib" : "registry:ui",
  target: path,
});
// a file, and its declarations if it's a JS engine
const filesFor = path => {
  const dts = path.replace(/\.js$/, ".d.ts");
  return path.endsWith(".js") && existsSync(dts) ? [fileEntry(path), fileEntry(dts)] : [fileEntry(path)];
};

// the theme: every rule in fabric.css (the :root variables and the .fui
// scope's base rules), added to the user's global CSS
const theme = {};
const themeCss = readFileSync("styles/fabric.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
for (const [, sel, body] of themeCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const props = {};
  for (const decl of body.split(";")) {
    const i = decl.indexOf(":");
    if (i > 0) props[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
  }
  theme[sel.trim().replace(/\s+/g, " ")] = { ...(theme[sel.trim().replace(/\s+/g, " ")] || {}), ...props };
}

// shared engines: one item each, so a project gets them once
const libs = [...new Set(docs.flatMap(d => d.shared))];
const libName = f => f.split("/").pop().replace(/\.[jt]s$/, "");

const items = [
  {
    name: "theme",
    type: "registry:theme",
    title: "Fabric Kit theme",
    description: "Every colour, radius, focus ring and curve Fabric Kit uses, as --fabric-* variables.",
    css: theme,
  },
  ...libs.map(f => {
    // the shared engines it imports itself (cloth-drop.js imports ./dither), so it installs whole on its own
    const uses = [...readFileSync(f, "utf8").matchAll(/from\s+["']\.\/([\w-]+)["']/g)].map(m => m[1]).filter(n => n !== libName(f));
    return {
      name: libName(f),
      type: "registry:lib",
      title: libName(f),
      description: `Fabric Kit's shared ${libName(f)} engine.`,
      ...(uses.length ? { registryDependencies: [...new Set(uses)].map(url) } : {}),
      files: filesFor(f),
    };
  }),
  ...docs.map(d => ({
    name: d.slug,
    type: "registry:ui",
    title: d.title,
    description: d.description,
    registryDependencies: [url("theme"), ...d.shared.map(f => url(libName(f))), ...(d.uses || []).map(url)],
    ...(d.dependencies?.length ? { dependencies: d.dependencies } : {}),
    files: d.files.flatMap(filesFor),
  })),
];

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "fabrickit",
  homepage: SITE,
  items,
};
writeFileSync("registry.json", JSON.stringify(registry, null, 2) + "\n");
console.log(`registry.json: ${items.length} items (${docs.map(d => d.slug).join(", ")})`);
execSync("npx shadcn build", { stdio: "inherit" });
