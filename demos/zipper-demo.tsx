"use client";

import * as React from "react";
import { Zipper } from "@/components/fabricui/zipper";
import { Button } from "@/components/fabricui/button";
import { Icon, I } from "./icon";

const CODE = "ZIPPED-20";

// a pocket with a discount code zipped inside
export default function ZipperDemo() {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const t = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <div className="flex flex-col items-center gap-3.5">
      <Zipper open={open} onOpenChange={setOpen} label="Unzip the pocket" className="w-[320px]">
        <div className="relative flex h-[380px] flex-col items-center justify-center px-7 pb-6 text-center">
          <p className="m-0 text-[12.5px] text-[var(--fabric-text-dim)]">You found the inside pocket</p>
          <p className="m-0 mt-2.5 text-[48px] font-medium leading-none tracking-[-0.045em] text-[var(--fabric-text)]">20% off</p>
          <p className="m-0 mt-3 max-w-[210px] text-pretty text-[13px] leading-[19px] text-[var(--fabric-text-mid)]">Your first order, any size. Use the code at checkout.</p>
          <div className="mt-7 flex h-11 w-[232px] items-center justify-between rounded-[calc(44px*var(--fabric-roundness))] border border-dashed border-[var(--fabric-line)] pl-4 pr-2">
            <span className="font-mono text-[14px] tracking-[0.06em] text-[var(--fabric-text)]">{CODE}</span>
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(CODE);
                setCopied(true);
                clearTimeout(t.current);
                t.current = setTimeout(() => setCopied(false), 1600);
              }}
            >
              <Icon d={copied ? I.tick : I.copy} />
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div className="absolute inset-x-0 bottom-5 flex justify-center">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Zip it back up</Button>
          </div>
        </div>
      </Zipper>
      <p className="m-0 text-[12.5px] text-[var(--fabric-text-dim)] transition-opacity duration-200" style={{ opacity: open ? 0 : 1 }}>
        Pull the tab down
      </p>
    </div>
  );
}
