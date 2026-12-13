"use client";

import { Globe } from "@/components/fabricui/globe";
import { Slides } from "@/components/docs/slides";

/** The dial of countries round the globe, starting on the visitor's own: scroll, drag, or use the keys. */
export default function GlobeDemo() {
  return (
    <Slides labels={["Side", "Dome"]} tabs="top">
      <Globe data-no-swipe="" />
      {/* the half globe rises from the frame's bottom edge, the full width of it */}
      <div className="self-end justify-self-stretch flex justify-center">
        <Globe layout="dome" data-no-swipe="" />
      </div>
    </Slides>
  );
}
