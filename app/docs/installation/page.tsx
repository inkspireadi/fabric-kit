import { pageMeta } from "@/lib/seo";
import { CodeBlock } from "@/components/docs/code-block";
import { AddCommand } from "@/components/docs/install";
import { SITE_URL } from "@/lib/docs";

export const metadata = pageMeta({
  title: "Installation",
  description: "Add Fabric Kit components to a React project with the shadcn CLI: one command per component, and the code is yours to change.",
  path: "/docs/installation",
});

export default function Installation() {
  return (
    <article>
      <h1 className="m-0 text-[22px] font-medium tracking-[-0.01em]">Installation</h1>
      <p className="doc-p mt-2">
        Fabric Kit components are copied into your project with the shadcn CLI, so the code is yours to read and change.
        They need React 19, and work with the Next.js App Router, Vite, or anything else that lets a component import
        its own .css file (the Next.js Pages Router doesn&apos;t). They take your app&apos;s font; they&apos;re designed with Geist.
      </p>

      <h2 className="doc-h2">1. Set up shadcn (once)</h2>
      <p className="doc-p mb-5">If your project doesn&apos;t have a <span className="inline-code">components.json</span> yet:</p>
      <CodeBlock code="npx shadcn@latest init" lang="bash" title="Terminal" />

      <h2 className="doc-h2">2. Add the theme (once)</h2>
      <p className="doc-p mb-5">
        Every colour, radius, focus ring and curve Fabric Kit uses, as <span className="inline-code">--fabric-*</span> variables. They&apos;re
        prefixed, so they never clash with your own theme. The CLI adds them to your global CSS.
      </p>
      <AddCommand target={`${SITE_URL}/r/theme.json`} />

      <h2 className="doc-h2">3. Add components</h2>
      <p className="doc-p mb-5">Each component page has its command. For example:</p>
      <AddCommand target={`${SITE_URL}/r/goo-slider.json`} />

      <h2 className="doc-h2">Light and dark</h2>
      <p className="doc-p mb-5">
        Components are dark by default. For light, put <span className="inline-code">data-theme=&quot;light&quot;</span> on{" "}
        <span className="inline-code">&lt;html&gt;</span>, or on any element: everything inside it follows, and{" "}
        <span className="inline-code">data-theme=&quot;dark&quot;</span> turns a part back. Switch it whenever you like; the
        components redraw in the new colours, the canvas effects included.
      </p>
      <CodeBlock code={`<html data-theme="light">`} lang="tsx" title="app/layout.tsx" />
      <p className="doc-p mb-5 mt-5">
        Using <span className="inline-code">next-themes</span>? Have it set the attribute (not a class), with dark first:
      </p>
      <CodeBlock code={`<ThemeProvider attribute="data-theme" defaultTheme="dark" themes={["dark", "light"]}>\n  {children}\n</ThemeProvider>`} lang="tsx" title="app/layout.tsx" />

      <h2 className="doc-h2">Optional: the @fabrickit name</h2>
      <p className="doc-p mb-5">
        Add the registry to your <span className="inline-code">components.json</span> and you can install by name, like{" "}
        <span className="inline-code">npx shadcn@latest add @fabrickit/goo-slider</span>.
      </p>
      <CodeBlock
        code={`{\n  "registries": {\n    "@fabrickit": "${SITE_URL}/r/{name}.json"\n  }\n}`}
        lang="json"
        title="components.json"
      />
    </article>
  );
}
