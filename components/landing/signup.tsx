"use client";

import * as React from "react";
import { Words } from "./reveal";
import { Field, FieldError, FieldSuccess, Input } from "@/components/fabricui/input";
import { Button } from "@/components/fabricui/button";

// where sign-ups go: the Loops form endpoint (https://app.loops.so/api/newsletter-form/<form id>), public by
// design, so it needs no key. Until it's set nothing is sent anywhere, and the form says so.
const ENDPOINT = process.env.NEXT_PUBLIC_SUBSCRIBE_URL;

type State = { kind: "idle" | "sending" | "done" | "error"; text?: string };

/**
 * Opt-in, and only that: an email address, sent to the list when someone
 * asks for it. No account, no tracking; one email per new component.
 */
export function Signup() {
  const [state, setState] = React.useState<State>({ kind: "idle" });
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setState({ kind: "error", text: "That doesn't look like an email address." });
    if (!ENDPOINT) return setState({ kind: "error", text: "Sign-ups open at launch. Check back soon." });
    setState({ kind: "sending" });
    try {
      // a form post (what Loops' form endpoint takes), tagged with where it came from
      const body = new URLSearchParams({ email, source: "fabrickit.org", userGroup: "Component updates" });
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      if (res.status === 429) return setState({ kind: "error", text: "Too many tries just now. Wait a minute and try again." });
      if (!res.ok) throw new Error(String(res.status));
      setState({ kind: "done", text: "You're on the list. We'll write when something new lands." });
    } catch {
      setState({ kind: "error", text: "Couldn't sign you up just now. Try again in a moment." });
    }
  };

  return (
    <section aria-labelledby="signup-title" className="mx-auto max-w-[1400px] px-6 pb-32 text-center">
      <h2 id="signup-title" data-reveal="words" className="m-0 text-[36px] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--fabric-text)] max-md:text-[30px]">
        <Words text="Get new components first" />
      </h2>
      <p data-reveal="blur" style={{ "--d": "250ms" } as React.CSSProperties} className="mx-auto mb-0 mt-3 max-w-[440px] text-pretty text-[15px] leading-[1.55] text-[var(--fabric-text-dim)]">
        One short email when a new component lands. No account, no tracking, unsubscribe in a click.
      </p>
      <form onSubmit={submit} noValidate data-reveal="up" style={{ "--d": "380ms" } as React.CSSProperties} className="mx-auto mt-8 w-[420px] max-w-full text-left">
        {/* the library's field (its scope styles the hint, error and success lines) */}
        <Field as="div">
          <div className="land-signup-row flex gap-2">
            <Input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@studio.com"
              aria-label="Email address"
              aria-invalid={state.kind === "error" || undefined}
              aria-describedby="signup-msg"
              onInput={() => state.kind === "error" && setState({ kind: "idle" })}
              disabled={state.kind === "done"}
            />
            <Button type="submit" disabled={state.kind === "sending" || state.kind === "done"}>
              {state.kind === "sending" ? "Joining…" : "Notify me"}
            </Button>
          </div>
          <span id="signup-msg" aria-live="polite" className="block min-h-[18px] pl-3">
            {state.kind === "error" ? <FieldError>{state.text}</FieldError>
              : state.kind === "done" ? <FieldSuccess>{state.text}</FieldSuccess>
              : null}
          </span>
        </Field>
      </form>
    </section>
  );
}
