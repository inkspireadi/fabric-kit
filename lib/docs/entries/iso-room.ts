import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "iso-room",
  title: "Iso Room",
  group: "Display",
  isNew: true,
  description: "An isometric room in hairlines, cut open toward you, for laying out furniture. Drag a piece and it lifts off the floor, leans into the move, lines up with the pieces around it, and settles onto the grid when you let go. Turn it with the handle beside its name, a double-click or R.",
  files: ["components/fabricui/iso-room.tsx", "components/fabricui/iso-room.css", "lib/fabricui/iso-room-engine.js"],
  shared: ["lib/fabricui/mount.js"],
  usage: `"use client";

import { IsoRoom } from "@/components/fabricui/iso-room";

export function Bedroom() {
  return (
    <IsoRoom
      width={4}
      depth={3.5}
      items={[
        { kind: "rug", x: 2, y: 1.8 },
        { kind: "sofa", x: 2, y: 0.5 },
        { kind: "plant", x: 0.35, y: 0.35 },
      ]}
      onChange={layout => console.log(layout)}
    />
  );
}`,
  props: [
    { name: "width", type: "number", default: "5", description: "The room inside the walls, metres, along the right-hand back wall." },
    { name: "depth", type: "number", default: "4", description: "Along the left-hand back wall." },
    { name: "wallHeight", type: "number", default: "1.5", description: "How tall the two back walls are, metres. The room is cut open toward you, on a floor slab, so nothing ever hides the furniture." },
    { name: "items", type: "IsoRoomItem[]", default: "a living room", description: "The furniture: { kind, x, y, rotation?, id?, label? }. Kinds: sofa, armchair, coffee-table, side-table, lamp, plant, sideboard, rug. x and y are the centre in metres from the back corner; rotation is in quarter turns (degrees)." },
    { name: "snap", type: "number", default: "0.1", description: "The grid a piece settles onto when you let go, metres. 0 for none." },
    { name: "onChange", type: "(items) => void", description: "After each move or turn: every piece's id, kind, x, y and rotation." },
    { name: "className", type: "string", description: "It fills the width it's given. Lines are --iso-wall and --iso-line, a piece you're on --iso-hi." },
  ],
};

export default entry;
