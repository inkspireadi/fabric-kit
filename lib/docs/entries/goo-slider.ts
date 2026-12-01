import type { DocEntry } from "../../docs";

const entry: DocEntry = {
  slug: "goo-slider",
  title: "Goo Slider",
  group: "Inputs",
  description: "Press the knob and a drop of goo pulls up out of it with the value, then drips back in.",
  files: [
    "components/fabricui/goo-slider.tsx", "components/fabricui/goo-slider.css", "lib/fabricui/goo-slider-engine.js",
    "components/fabricui/goo-range.tsx", "components/fabricui/goo-range.css", "lib/fabricui/goo-range-engine.js",
    "components/fabricui/goo-steps.tsx", "components/fabricui/goo-steps.css", "lib/fabricui/goo-steps-engine.js",
    "components/fabricui/goo-liquid.tsx", "components/fabricui/goo-liquid.css", "lib/fabricui/goo-liquid-engine.js",
  ],
  shared: ["lib/fabricui/goo.js", "lib/fabricui/mount.js"],
  usage: `import { GooSlider } from "@/components/fabricui/goo-slider";

export function Volume() {
  const [value, setValue] = React.useState(64);
  return <GooSlider value={value} onValueChange={setValue} label="Volume" />;
}

// the other three work the same way: GooRange (two knobs), GooSteps (snaps to stops), GooLiquid
import { GooRange } from "@/components/fabricui/goo-range";
<GooRange min={0} max={1000} step={10} defaultValue={[180, 640]} onValueChange={setRange} />`,
  props: [
    { name: "value", type: "number", description: "The value, if you control it." },
    { name: "defaultValue", type: "number", default: "50", description: "The starting value when you don't." },
    { name: "min", type: "number", default: "0", description: "The lowest value." },
    { name: "max", type: "number", default: "100", description: "The highest value." },
    { name: "onValueChange", type: "(value: number) => void", description: "Called with each new whole-number value." },
    { name: "label", type: "string", default: '"Value"', description: "The accessible name." },
  ],
};

export default entry;
