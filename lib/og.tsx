import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { MARK_PATH } from "@/components/brand-mark";

export const OG_SIZE = { width: 1200, height: 630 };

/** Geist, the site's face, from Google Fonts (TrueType, which the image renderer reads); none if it can't be had. */
async function geist(weight: number) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Geist:wght@${weight}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** The backdrop: Fabric Kit's own weave gradient in violet, dark on the left (lib/og-bg.png). */
async function backdrop() {
  try {
    return `data:image/png;base64,${(await readFile(path.join(process.cwd(), "lib/og-bg.png"))).toString("base64")}`;
  } catch {
    return null;
  }
}

/** Cut a long line at a word, so it stays within three short lines. */
function clip(s: string, max = 110) {
  if (s.length <= max) return s;
  return `${s.slice(0, s.lastIndexOf(" ", max)).replace(/[,;:.]$/, "")}…`;
}

/**
 * A link preview: the violet weave on the right, and on the dark left the mark,
 * then the title and one quiet line. (⌘ is written "Cmd+": the image's font has no glyph for it.)
 */
export async function ogImage({ title, line }: { title: string; line: string }) {
  const [regular, medium, bg] = await Promise.all([geist(400), geist(500), backdrop()]);
  const fonts = [
    ...(regular ? [{ name: "Geist", data: regular, weight: 400 as const }] : []),
    ...(medium ? [{ name: "Geist", data: medium, weight: 500 as const }] : []),
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "68px 72px 72px", background: "#030306", color: "#f2f2f2", fontFamily: "Geist",
          ...(bg ? { backgroundImage: `url(${bg})`, backgroundSize: "1200px 630px" } : {}),
        }}
      >
        <svg width="44" height="44" viewBox="0 0 26 26"><path d={MARK_PATH} fill="#f2f2f2" /></svg>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 500 }}>
          <div style={{ fontSize: 60, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{title}</div>
          <div style={{ fontSize: 24, color: "rgba(242,242,242,0.58)", marginTop: 18, lineHeight: 1.4 }}>{clip(line.replace(/⌘\s?/g, "Cmd+"))}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: fonts.length ? fonts : undefined },
  );
}
