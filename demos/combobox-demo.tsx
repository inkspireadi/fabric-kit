"use client";

import * as React from "react";
import { Combobox, avatarLead, type ComboboxHandle } from "@/components/fabricui/combobox";
import { Slides, Variant } from "@/components/docs/slides";
import "./combobox-demo.css";

/* ---------- One: assign a person ---------- */
const PEOPLE = [
  ["mira", "Mira Chen", "Design", "Suggested"], ["jon", "Jon Park", "Engineering", "Suggested"], ["ada", "Ada Lee", "Engineering", "Suggested"],
  ["sam", "Sam Rivera", "Research", "Everyone"], ["noah", "Noah Kim", "Design", "Everyone"], ["lena", "Lena Ortiz", "Marketing", "Everyone"],
  ["theo", "Theo Grant", "Support", "Everyone"], ["iris", "Iris Novak", "Engineering", "Everyone"],
];
const PEOPLE_OPTIONS = PEOPLE.map(([value, label, meta, group]) => ({ value, label, meta, group, lead: avatarLead(label) }));
const INVITE = {
  label: (q: string) => `Invite ${q}`,
  make: (q: string) => ({ value: "invite:" + q, label: q, meta: "Invited", lead: `<span class="avatar avatar--xs">${q[0].toUpperCase()}</span>` }),
};

/* ---------- Several: labels as chips ---------- */
const LABELS = [
  { value: "bug", label: "Bug", dot: "var(--fabric-danger)" },
  { value: "feature", label: "Feature", dot: "var(--fabric-success)" },
  { value: "design", label: "Design", dot: "var(--fabric-text)" },
  { value: "docs", label: "Docs", dot: "#8c8c8c" },
  { value: "research", label: "Research", dot: "#8c8c8c" },
  { value: "performance", label: "Performance", dot: "#8c8c8c" },
  { value: "accessibility", label: "Accessibility", dot: "#8c8c8c" },
  { value: "onboarding", label: "Onboarding", dot: "#8c8c8c" },
];
const CREATE = {
  label: (q: string) => `Create ${q}`,
  make: (q: string) => ({ value: q.toLowerCase().replace(/\s+/g, "-"), label: q, dot: "#8c8c8c" }),
};

// the same two screens as the original Combobox page
export default function ComboboxDemo() {
  const one = React.useRef<ComboboxHandle>(null);
  const several = React.useRef<ComboboxHandle>(null);
  return (
    <Slides labels={["One", "Several"]} onChange={() => { one.current?.close({ restore: true }); several.current?.close({ restore: true }); }}>
      <Variant label="One">
        <div className="demo-combobox cbp-screen">
          <Combobox ref={one} label="Assign to" placeholder="Search people" defaultValue="ada" options={PEOPLE_OPTIONS} create={INVITE} empty={q => `No one matches “${q}”`} />
        </div>
      </Variant>
      <Variant label="Several">
        <div className="demo-combobox cbp-screen">
          <Combobox ref={several} multiple label="Labels" placeholder="Add labels" defaultValue={["design", "feature"]} options={LABELS} create={CREATE} empty={q => `No labels match “${q}”`} />
        </div>
      </Variant>
    </Slides>
  );
}
