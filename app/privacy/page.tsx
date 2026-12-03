import type { Metadata } from "next";
import { Legal, Part } from "@/components/landing/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "What Fabric Kit collects when you visit or install a component, and what it doesn't.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <Legal title="Privacy" updated="3 December 2026">
      <Part title="In short">
        <p>
          Fabric Kit uses no cookies and no ad trackers, and doesn&apos;t sell or share anything about you. It counts visits
          anonymously, and keeps your email address only if you sign up for updates.
        </p>
      </Part>
      <Part title="When you visit">
        <p>
          The site counts visits with Vercel Web Analytics and measures how fast pages load with Vercel Speed Insights.
          Both work without cookies and don&apos;t identify you. What they record:
        </p>
        <ul>
          <li>which pages were viewed, and the site you came from</li>
          <li>your country, and your browser, operating system and device type</li>
          <li>how long pages took to load and respond</li>
        </ul>
        <p>
          The site is hosted on Vercel, whose servers handle each request the way any web host does. Installing a component
          with the shadcn CLI is just such a request for its files.
        </p>
      </Part>
      <Part title="In your browser">
        <p>
          If you switch between light and dark, that choice is saved in your browser&apos;s local storage so the site
          remembers it. It never leaves your device.
        </p>
      </Part>
      <Part title="If you sign up for updates">
        <p>
          Your email address is used for one thing: an email when a new component lands. It isn&apos;t shared or sold,
          and every email has a link to unsubscribe in a click.
        </p>
      </Part>
      <Part title="Changes and questions">
        <p>
          If this changes, this page will say so, with a new date at the top. Questions, or to have your email address
          removed: <a href="mailto:hello@fabrickit.org">hello@fabrickit.org</a>.
        </p>
      </Part>
    </Legal>
  );
}
