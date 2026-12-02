import { readFile } from "node:fs/promises";
import path from "node:path";
import { codeToHtml } from "shiki";
import { codeFiles, codeId, fileOfId, langOf } from "@/lib/docs/code";

// built once, at build time: one small file per source file, served from the CDN
export const dynamic = "force-static";

export function generateStaticParams() {
  return codeFiles().map(f => ({ file: codeId(f) }));
}

/** A source file, whole: its text (for copying) and its highlighted HTML (for showing). */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const file = fileOfId((await params).file);
  if (!codeFiles().includes(file)) return new Response("Not found", { status: 404 });   // only the files the docs show
  const code = await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file), "utf8");
  const html = await codeToHtml(code, { lang: langOf(file), themes: { dark: "vesper", light: "github-light" }, defaultColor: false });
  return Response.json({ code, html });
}
