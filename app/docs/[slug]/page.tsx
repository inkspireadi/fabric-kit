import Link from "next/link";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { docs, docBySlug, SITE_URL } from "@/lib/docs";
import { demos } from "@/demos";
import { Preview } from "@/components/docs/preview";
import { CodeBlock } from "@/components/docs/code-block";
import { Tabs } from "@/components/docs/tabs";
import { AddCommand } from "@/components/docs/install";

export function generateStaticParams() {
  return docs.map(d => ({ slug: d.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const doc = docBySlug((await params).slug);
  return doc ? { title: doc.title, description: doc.description } : {};
}

// pages are prerendered at build time, so reading the sources here is fine
const read = (f: string) => readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), f), "utf8");
const lang = (f: string) => (f.endsWith(".css") ? "css" : f.endsWith(".tsx") ? "tsx" : "js");

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const doc = docBySlug(slug);
  if (!doc) notFound();
  const Demo = demos[slug as keyof typeof demos];
  const sources = await Promise.all(doc.files.map(async f => ({ file: f, code: await read(f) })));
  const shared = await Promise.all(doc.shared.map(async f => ({ file: f, code: await read(f) })));

  return (
    <article>
      <header className="mb-8">
        <h1 className="m-0 text-[22px] font-medium tracking-[-0.01em] text-[var(--fabric-text)]">{doc.title}</h1>
        <p className="doc-p mt-2">{doc.description}</p>
      </header>

      <Preview>{Demo ? <Demo /> : null}</Preview>

      <h2 className="doc-h2">Installation</h2>
      <Tabs tabs={["Command", "Manual"]}>
        <div>
          <AddCommand target={`${SITE_URL}/r/${slug}.json`} />
          <p className="doc-p mt-5">
            This copies the component into <span className="inline-code">components/fabricui</span>
            {(doc.shared.length > 0 || doc.files.some(f => f.startsWith("lib/"))) && <> and its engine into <span className="inline-code">lib/fabricui</span></>}.
            It&apos;s your code from then on. First time? Add the theme once: see{" "}
            <Link className="underline decoration-white/20 underline-offset-4 hover:decoration-white/60" href="/docs/installation">Installation</Link>.
          </p>
        </div>
        <div className="flex flex-col gap-5">
          <p className="doc-p m-0">
            Make sure the Fabric UI theme is in your global CSS (see Installation), then copy the files under Code below into your project, at the same paths
            {shared.length > 0 ? ", along with the shared engine it uses:" : "."}
          </p>
          {shared.map(s => (
            <CodeBlock key={s.file} code={s.code} lang={lang(s.file)} title={s.file} collapseAt={14} />
          ))}
        </div>
      </Tabs>

      <h2 className="doc-h2">Code</h2>
      <div className="flex flex-col gap-4">
        {sources.map(s => (
          <CodeBlock key={s.file} code={s.code} lang={lang(s.file)} title={s.file} collapseAt={14} />
        ))}
      </div>

      <h2 className="doc-h2">Usage</h2>
      <CodeBlock code={doc.usage} lang="tsx" title="Usage" />

      <h2 className="doc-h2">Props</h2>
      <div className="overflow-hidden rounded-[var(--fabric-radius)] bg-[var(--fabric-surface)] shadow-[var(--fabric-edge)]">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="text-[12px] text-[var(--fabric-text-dim)]">
              <th className="px-4 py-3 font-normal">Prop</th>
              <th className="px-4 py-3 font-normal">Type</th>
              <th className="px-4 py-3 font-normal">Default</th>
            </tr>
          </thead>
          <tbody>
            {doc.props.map(p => (
              <tr key={p.name} className="border-t border-white/[0.05] align-top">
                <td className="px-4 py-3">
                  <span className="font-mono text-[12.5px] text-[var(--fabric-text)]">{p.name}</span>
                  <p className="m-0 mt-1 max-w-[340px] text-[12.5px] leading-[1.55] text-[var(--fabric-text-dim)]">{p.description}</p>
                </td>
                <td className="px-4 py-3 font-mono text-[12px] text-[var(--fabric-text-mid)]">{p.type}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-[var(--fabric-text-mid)]">{p.default ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
