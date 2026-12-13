"use client";

import * as React from "react";
import { RouteMap, MOMA_NEARBY } from "@/components/fabricui/route-map";
import { Slides } from "@/components/docs/slides";

const fill = { aspectRatio: "auto" } as const;

/** Around MoMA: pick somewhere nearby and walk there; and a delivery from a bakery on W 51st St to whichever building you pick. Drag sideways to turn round either. */
export default function RouteMapDemo() {
  return (
    <Slides labels={["Nearby", "Delivery"]} tabs="top">
      <RouteMap data-no-swipe="" className="self-stretch justify-self-stretch" style={fill} from={MOMA_NEARBY.from} places={MOMA_NEARBY.places} />
      <RouteMap
        data-no-swipe=""
        className="self-stretch justify-self-stretch"
        style={fill}
        interactive
        from={{ label: "Pickup", title: "Bakery · W 51st St", at: [40.759709, -73.978021] }}
      />
    </Slides>
  );
}
