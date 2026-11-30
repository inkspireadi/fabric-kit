import { Tabs } from "./tabs";
import { CodeBlock } from "./code-block";

const PMS = [
  ["npm", "npx shadcn@latest add"],
  ["pnpm", "pnpm dlx shadcn@latest add"],
  ["yarn", "yarn shadcn@latest add"],
  ["bun", "bunx --bun shadcn@latest add"],
] as const;

/** The add command, for each package manager. */
export function AddCommand({ target }: { target: string }) {
  return (
    <Tabs tabs={PMS.map(p => p[0])} small>
      {PMS.map(([pm, cmd]) => (
        <CodeBlock key={pm} code={`${cmd} ${target}`} lang="bash" title="Terminal" />
      ))}
    </Tabs>
  );
}
