import { ImageResponse } from "next/og";
import { NAME } from "./seo";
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

/**
 * A link preview in the site's look: the dark page with a faint dither of dots,
 * the mark and name, and the page's title and line. (⌘ is written "Cmd+": the image's font has no glyph for it.)
 */
export async function ogImage({ kicker, title, line, path }: { kicker: string; title: string; line: string; path: string }) {
  const [regular, medium] = await Promise.all([geist(400), geist(500)]);
  const fonts = [
    ...(regular ? [{ name: "Geist", data: regular, weight: 400 as const }] : []),
    ...(medium ? [{ name: "Geist", data: medium, weight: 500 as const }] : []),
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "64px 72px", background: "#0c0c0c", color: "#ececec", fontFamily: "Geist",
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.2px, transparent 1.4px)", backgroundSize: "12px 12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <svg width="44" height="44" viewBox="0 0 26 26"><path d={MARK_PATH} fill="#ececec" /></svg>
          <div style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.01em" }}>{NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, color: "rgba(236,236,236,0.5)", marginBottom: 18 }}>{kicker}</div>
          <div style={{ fontSize: title.length > 24 ? 72 : 96, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1.02, maxWidth: 980 }}>{title}</div>
          <div style={{ fontSize: 30, color: "rgba(236,236,236,0.62)", marginTop: 26, lineHeight: 1.4, maxWidth: 940 }}>{line.replace(/⌘\s?/g, "Cmd+")}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "rgba(236,236,236,0.42)" }}>
          <div>Fabric, dither and goo</div>
          <div>{`fabrickit.org${path === "/" ? "" : path}`}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: fonts.length ? fonts : undefined },
  );
}
