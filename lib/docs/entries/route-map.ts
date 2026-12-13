import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "route-map",
  title: "Route map",
  group: "Display",
  isNew: true,
  description: "Midtown Manhattan's real buildings in x-ray style, with a route drawn along the streets. Track a delivery, list nearby places to walk to, or let people pick a building and ride there at street level. Drag sideways to turn it.",
  files: ["components/fabricui/route-map.tsx", "components/fabricui/route-map.css", "lib/fabricui/route-map-engine.js", "lib/fabricui/route-map-city.js"],
  shared: ["lib/fabricui/mount.js"],
  usage: `"use client";

import { RouteMap } from "@/components/fabricui/route-map";

export function OrderTracker({ progress }: { progress: number }) {
  return (
    <RouteMap
      route={[[40.759709, -73.978021], [40.760529, -73.979969], [40.763034, -73.978142], [40.762073, -73.975862]]}
      progress={progress}
      courier="4 min away"
      from={{ label: "Picked up", title: "Bakery · W 51st St" }}
      to={{ label: "Drop-off", title: "Your door · W 55th St" }}
    />
  );
}`,
  props: [
    { name: "route", type: "[lat, lng][]", default: "MOMA_WALK.route", description: "The way, corner by corner along the streets. Midtown Manhattan only: within about 400 m of 5th Ave and 53rd St. Left out, it's the walk from the 5 Av / 53 St subway to MoMA." },
    { name: "from", type: "{ label?, title, at? }", description: "The start's label: a small line in the accent colour over a name. It stands at the route's start, or at `at` ([lat, lng])." },
    { name: "to", type: "{ label?, title, at? }", description: "The destination's label. The building at its end (or at `at`) glows through the city." },
    { name: "progress", type: "number", description: "0 to 1 along the route, for a delivery: a courier moves there and the way behind it lights up; at 1 a ring runs out from the door. Leave it out for directions." },
    { name: "courier", type: "string", description: "A line over the courier, like \"4 min away\"." },
    { name: "interactive", type: "boolean", default: "false", description: "Let people pick the destination. Hovering lights a building up; a click finds the way to its door along the street grid, draws it in, then the camera comes down into the street behind the courier, rides the route with it, and rises back over the building. The courier sets off from `from.at`. `route`, `to`, `progress` and `courier` aren't used." },
    { name: "places", type: "{ kind, title, detail?, at }[]", description: "Places near `from` to go to: subway, bus, bike or park (`MOMA_NEARBY` has some round MoMA). A dropdown in the corner lists them by kind with the walk to each; hovering one shows its marker on the map, and picking it walks you there along the streets at street level. Closed, the dropdown shows where you're going and how far is left." },
    { name: "className", type: "string", description: "It fills the width it's given, at 16:10. Set a height (and aspect-ratio: auto) to fill a box. The building data is NYC Open Data's footprints." },
  ],
};

export default entry;
