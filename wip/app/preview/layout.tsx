import { Preview } from "@/components/docs/preview";

// Check pages used while porting (app/preview/<slug>/page.tsx): one demo in
// the same canvas, at the same width, as on its docs page. Not linked anywhere.
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="ml-[216px] min-h-screen px-10 py-10">
      <div className="mx-auto max-w-[880px]">
        <Preview>{children}</Preview>
      </div>
    </main>
  );
}
