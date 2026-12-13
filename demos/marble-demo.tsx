"use client";

import * as React from "react";
import { Marble } from "@/components/fabricui/marble";

/** A glass marble on a page about glass. Drag it and let go. */
export default function MarbleDemo() {
  return (
    <Marble data-no-swipe="" className="self-stretch justify-self-stretch" style={{ aspectRatio: "auto", minHeight: 560 }}>
      <p>Glass is a liquid that forgot to keep moving. Sand, soda and lime are heated past the point where they remember being crystals, then cooled too quickly to find their places again. What is left is a solid with the manners of a pour.</p>
      <p>A marble starts as a rod of that glass, still soft, cut into short lengths by a pair of shears. Each piece drops onto two turning rollers with a spiral groove, and the grooves walk it along while it spins. By the end of the run it has rounded itself, and it has cooled enough to keep the shape.</p>
      <p>Set one on a page and the words under it swell. A ball of glass bends light at the top, again at the bottom, and the two bends together make a lens that doubles whatever lies under it. The letters in the middle come up large and upright. Near the edge they stretch, turn and slide out of reach.</p>
      <p>Roll it and the reflections stay where the lamps are. Clear glass has nothing in it to turn, so the only sign it is moving is the page itself, sliding through it word by word as it goes.</p>
      <p>Its shadow is lighter than you would expect. Most of the light that should have reached the table goes through the glass instead, and comes out the other side bent toward a point.</p>
    </Marble>
  );
}
