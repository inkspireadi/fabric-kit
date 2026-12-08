"use client";

import * as React from "react";
import { Folder } from "@/components/fabricui/folder";

/** A folder with its name and count under it, as on a desktop. */
export default function FolderDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <Folder open={open} onOpenChange={setOpen} label="Projects" />
      <div className="text-center">
        <p className="m-0 text-[13.5px] font-medium text-[var(--fabric-text)]">Projects</p>
        <p className="m-0 mt-0.5 text-[12px] text-[var(--fabric-text-dim)]">{open ? "Open" : "12 files"}</p>
      </div>
    </div>
  );
}
