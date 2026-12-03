import type { Metadata } from "next";
import { Legal, Part } from "@/components/landing/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Terms",
  description: "The terms for using the Fabric Kit site and its components.",
  path: "/terms",
});

export default function Terms() {
  return (
    <Legal title="Terms" updated="3 December 2026">
      <Part title="Using the components">
        <p>
          The components are free to use under the MIT License. Copy them into your projects, personal or commercial, and
          change them however you like: once installed, the code is yours.
        </p>
      </Part>
      <Part title="As they are">
        <p>
          The site and the components are provided as they are, without warranty of any kind. Test them in your own
          project before you rely on them. Fabric Kit isn&apos;t liable for any loss or damage that comes from using them.
        </p>
      </Part>
      <Part title="The site">
        <p>
          Please don&apos;t use the site in ways that harm it or its visitors, such as overloading it with automated
          requests. Pages, components and these terms may change; the date at the top says when they last did.
        </p>
      </Part>
      <Part title="Questions">
        <p>
          Email <a href="mailto:hello@fabrickit.org">hello@fabrickit.org</a>, or ask{" "}
          <a href="https://x.com/AdityaSur11" target="_blank" rel="noreferrer">@AdityaSur11 on X</a>.
        </p>
      </Part>
    </Legal>
  );
}
