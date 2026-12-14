import type { NextConfig } from "next";

// a static docs site: every page is built ahead of time into out/, which Cloudflare
// serves as plain files (wrangler.jsonc). www.fabrickit.org → fabrickit.org is a redirect
// rule on Cloudflare, since a static site has no server to send it.
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
