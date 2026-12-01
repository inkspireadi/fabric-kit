import { Avatar } from "@/components/fabricui/avatar";

/**
 * Who made it: a small pill floating in the bottom right corner (the
 * library's ghost button, with the maker's picture in the library's Avatar),
 * linking to their X profile. The picture is kept on this site, not loaded
 * from X.
 */
export function Credit() {
  return (
    <a
      href="https://x.com/AdityaSur11"
      target="_blank"
      rel="noreferrer"
      className="land-credit fui-btn fui-btn--ghost fui-btn--sm"
    >
      <Avatar size="xs" name="Adi" decorative className="land-credit__face">
        {/* eslint-disable-next-line @next/next/no-img-element -- a 24px picture, served as is */}
        <img src="/adi.jpg" alt="" width={24} height={24} />
      </Avatar>
      Built by Adi
    </a>
  );
}
