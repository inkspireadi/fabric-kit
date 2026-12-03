import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { CodeBlock } from "./code-block";
import { docBySlug } from "@/lib/docs";

// pages are prerendered at build time, so reading the sources here is fine
const read = (f: string) => readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), f), "utf8");
const lang = (f: string) => (f.endsWith(".css") ? "css" : f.endsWith(".tsx") ? "tsx" : "js");
const Code = ({ children }: { children: React.ReactNode }) => <span className="inline-code">{children}</span>;
const link = "underline decoration-white/20 underline-offset-4 hover:decoration-white/60 light:decoration-black/20 light:hover:decoration-black/50";

type Step = { title: string; body: React.ReactNode; files?: { file: string; code: string }[]; extra?: React.ReactNode };

/** One numbered step, with the line that joins it to the next. */
function StepItem({ n, last, step }: { n: number; last: boolean; step: Step }) {
  return (
    <li className="relative grid grid-cols-[28px_1fr] gap-x-4">
      {!last && <span aria-hidden="true" className="absolute left-[13.5px] top-8 bottom-1 w-px bg-white/[0.08] light:bg-black/[0.08]" />}
      <span aria-hidden="true" className="relative z-10 grid size-7 place-items-center rounded-full bg-[var(--fabric-raised)] text-[12px] font-medium text-[var(--fabric-text)] shadow-[var(--fabric-edge)] tabular-nums">
        {n}
      </span>
      <div className={`min-w-0 ${last ? "" : "pb-9"}`}>
        <h3 className="m-0 pt-[3px] text-[14px] font-medium leading-[22px] text-[var(--fabric-text)]">
          <span className="sr-only">Step {n}: </span>{step.title}
        </h3>
        <div className="doc-p mb-0 mt-1.5">{step.body}</div>
        {(step.files?.length || step.extra) && (
          <div className="mt-4 flex flex-col gap-3">
            {step.extra}
            {step.files?.map(f => <CodeBlock key={f.file} code={f.code} lang={lang(f.file)} title={f.file} collapseAt={14} file={f.file} />)}
          </div>
        )}
      </div>
    </li>
  );
}

/**
 * The manual install, as numbered steps: the theme, what it builds on, the
 * shared engines, the component's own files, the import alias, then using it.
 */
export async function ManualSteps({ slug }: { slug: string }) {
  const doc = docBySlug(slug)!;
  const [theme, shared, own] = await Promise.all([
    read("styles/fabric.css"),
    Promise.all(doc.shared.map(async f => ({ file: f, code: await read(f) }))),
    Promise.all(doc.files.map(async f => ({ file: f, code: await read(f) }))),
  ]);
  const uses = (doc.uses ?? []).map(s => docBySlug(s)).filter(Boolean);

  const steps: Step[] = [
    {
      title: "Add the theme (once)",
      body: <>Every colour, radius and curve the components use, as <Code>--fabric-*</Code> variables. Save it as <Code>fabric.css</Code> next to your global CSS and import it there. If you&apos;ve added another Fabric Kit component before, skip this.</>,
      extra: <CodeBlock code={`@import "./fabric.css";`} lang="css" title="globals.css" />,
      files: [{ file: "fabric.css", code: theme }],
    },
  ];
  if (doc.dependencies?.length) {
    steps.push({
      title: "Install its packages",
      body: <>It needs {doc.dependencies.map((d, i) => <span key={d}>{i ? ", " : ""}<Code>{d}</Code></span>)} from npm.</>,
      extra: <CodeBlock code={`npm install ${doc.dependencies.join(" ")}`} lang="bash" title="Terminal" />,
    });
  }
  if (uses.length) {
    steps.push({
      title: `Add what it builds on`,
      body: <>
        It uses {uses.map((u, i) => (
          <span key={u!.slug}>{i ? (i === uses.length - 1 ? " and " : ", ") : ""}<Link className={link} href={`/docs/${u!.slug}`}>{u!.title}</Link></span>
        ))}. Add {uses.length === 1 ? "it" : "them"} first, the same way (skip any you already have).
      </>,
    });
  }
  if (shared.length) {
    steps.push({
      title: "Copy the shared engines",
      body: <>Plain JavaScript that does the motion, shared between components. Create each file at the same path in your project; if a file is already there from another component, keep it.</>,
      files: shared,
    });
  }
  steps.push(
    {
      title: `Copy the ${doc.title} files`,
      body: <>The component itself. Create {own.length === 1 ? "it" : "each one"} at the same path in your project. It&apos;s your code from here on.</>,
      files: own,
    },
    {
      title: "Check the import paths",
      body: <>The files import each other through the <Code>@/</Code> alias (the shadcn default, there in a new Next.js app). If your project doesn&apos;t have it, add it to <Code>tsconfig.json</Code>, or change the imports to relative paths.</>,
      extra: <CodeBlock code={`{\n  "compilerOptions": {\n    "baseUrl": ".",\n    "paths": { "@/*": ["./*"] }\n  }\n}`} lang="json" title="tsconfig.json" />,
    },
    {
      title: "Use it",
      body: <>Import it from <Code>@/components/fabricui/{own.find(f => f.file.endsWith(".tsx"))?.file.split("/").pop()?.replace(".tsx", "") ?? slug}</Code>. The <a className={link} href="#usage">Usage</a> example below shows it in a page.</>,
    },
  );

  return (
    <ol className="m-0 list-none p-0">
      {steps.map((s, i) => <StepItem key={s.title} n={i + 1} last={i === steps.length - 1} step={s} />)}
    </ol>
  );
}
