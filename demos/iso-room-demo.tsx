"use client";

import * as React from "react";
import { IsoRoom } from "@/components/fabricui/iso-room";

/** A living room, 5 × 4 m. Drag the furniture; double-click a piece to turn it. */
export default function IsoRoomDemo() {
  return <IsoRoom data-no-swipe="" style={{ maxWidth: 640 }} />;
}
