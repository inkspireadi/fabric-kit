import { Badge } from "@/components/fabricui/badge";

// replies on X to the posts showing the components (map, upload bar, menu, calendar),
// quoted as written (emoji left out; one typo fixed). Jokes and questions left out.
const QUOTES = [
  "The pixel-dot upload bar is a lovely detail — the whole interaction feels smooth and intentional.",
  "That's a phenomenal work right there. The folding animation is done really smooth.",
  "This is stunning! Reminds me a bit of the Marauders Map",
  "The pixel dots at the front of the upload bar are such a cool detail.",
  "ok the dotted fog over sf is so good",
  "Looks awesome. Love the fabric look!",
  "Love the fabric texture!",
  "the dotted pattern texture is crazy at the end",
  "That little feature when the element flutters at the end",
  "almost like a curtain, very sleekk",
  "It's really a cool material to experiment",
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

/**
 * One row of labels drifting sideways forever; hover holds it still. The
 * track is four copies (only the first is read out or tabbed to), and it
 * slides by half, so the loop is seamless and wide enough for any screen.
 */
function Row({ quotes, reverse }: { quotes: string[]; reverse?: boolean }) {
  const set = (hidden?: boolean) => (
    <ul className="love-set" aria-hidden={hidden || undefined} inert={hidden || undefined}>
      {quotes.map(q => (
        <li key={q}><Badge>{q}</Badge></li>
      ))}
    </ul>
  );
  return (
    <div className="love-row">
      <div className={`love-track${reverse ? " love-track--rev" : ""}`}>{set()}{set(true)}{set(true)}{set(true)}</div>
    </div>
  );
}

/**
 * What people said about it: two rows of quiet labels drifting opposite
 * ways. With reduced motion they stand still and scroll by hand.
 */
export function Testimonials() {
  // shared out longest first, each to the shorter row, so both rows are about as long
  const rows: [string[], string[]] = [[], []];
  const len = [0, 0];
  for (const q of [...QUOTES].sort((a, b) => b.length - a.length)) { const i = len[0] <= len[1] ? 0 : 1; rows[i].push(q); len[i] += q.length + 6; }
  // then each row alternates long and short, so it has a rhythm rather than a run of long ones
  const mix = (row: string[]) => row.flatMap((_, i) => (i % 2 ? [] : [row[i / 2]]).concat(i % 2 ? [row[row.length - 1 - (i - 1) / 2]] : [])).filter((q, i, all) => all.indexOf(q) === i);
  return (
    <section aria-label="What people said on X" className="flex flex-col gap-2.5">
      <Row quotes={mix(rows[0])} />
      <Row quotes={mix(rows[1])} reverse />
    </section>
  );
}
