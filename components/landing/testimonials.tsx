import type * as React from "react";
import { Words } from "./reveal";

// replies on X to the posts showing the components (map, upload bar, menu, calendar),
// quoted as written (emoji left out; one typo fixed). No names: just what was said.
const QUOTES = [
  "That's a phenomenal work right there. The folding animation is done really smooth.",
  "The pixel-dot upload bar is a lovely detail — the whole interaction feels smooth and intentional.",
  "This is stunning! Reminds me a bit of the Marauders Map",
  "That little feature when the element flutters at the end",
  "the dotted pattern texture is crazy at the end",
  "The pixel dots at the front of the upload bar are such a cool detail.",
  "It's really a cool material to experiment",
  "ok the dotted fog over sf is so good",
  "Looks awesome. Love the fabric look!",
  "almost like a curtain, very sleekk",
  "Love the fabric texture!",
  "the extra details on the drop",
  "Nice can't wait to use some",
  "This interaction is so cool",
  "saving this interaction rn",
  "Seamless transitions",
  "looks so clean!",
  "this looks so good",
  "that's really cool",
  "That's sick!",
  "it's so real!!",
  "Amazing",
  "Incredible",
  "love this",
  "Looks great!",
  "Very nice idea",
  "Looks engaging",
  "This is so cool!",
];

// a sentence gets a tall tile, a few words a short one; the fewer the words, the bigger they're set
const tall = (q: string) => q.length > 40;
const look = (q: string) => (tall(q) ? "love-q--tall" : q.length <= 16 ? "love-q--loud" : "love-q--short");

// dealt into five columns: the tall ones first, spread evenly, then the short ones in between
const COLS = 5;
const columns: string[][] = Array.from({ length: COLS }, () => []);
QUOTES.filter(tall).forEach((q, i) => columns[i % COLS].push(q));
QUOTES.filter(q => !tall(q)).forEach((q, i) => {
  const col = columns[(i + 1) % COLS];
  col.splice(Math.min(col.length, 1 + 2 * Math.floor(i / COLS)), 0, q);
});

/** One column of quote tiles, sliding up or down forever (two copies, so it loops seamlessly). */
function Column({ quotes, i }: { quotes: string[]; i: number }) {
  const set = (hidden?: boolean) => (
    <ul className="love-set" aria-hidden={hidden || undefined}>
      {quotes.map(q => (
        <li key={q} className={`love-q ${look(q)}`}>
          <span className="love-q__mark" aria-hidden="true">&ldquo;</span>
          <blockquote>{q}</blockquote>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`love-col love-col--${i}`}>
      <div className="love-track">{set()}{set(true)}</div>
    </div>
  );
}

/**
 * What people said on X: every quote, as a bento of small tiles in five
 * columns that drift up and down at their own pace, faded top and bottom.
 * Hover holds a column still and tips the tile under the pointer. Nobody's
 * name, just the words. With reduced motion it stands still.
 */
export function Testimonials() {
  return (
    <section aria-labelledby="love-title" className="mx-auto max-w-[1400px] px-6 pb-32">
      <div className="mb-10 flex flex-col items-center text-center">
        <h2 id="love-title" data-reveal="words" className="m-0 text-[36px] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--fabric-text)] max-md:text-[30px]">
          <Words text="What people said" />
        </h2>
        <p data-reveal="blur" style={{ "--d": "200ms" } as React.CSSProperties} className="mb-0 mt-3 max-w-[420px] text-pretty text-[15px] leading-[1.55] text-[var(--fabric-text-dim)]">
          Replies on X to the first clips of the components, as they were written.
        </p>
      </div>
      <div data-reveal="up" style={{ "--d": "250ms" } as React.CSSProperties} className="love-wall">
        {columns.map((quotes, i) => <Column key={i} quotes={quotes} i={i} />)}
      </div>
    </section>
  );
}
