import type { NextConfig } from "next";

// a static docs site: every page is prerendered at build time
const nextConfig: NextConfig = {
  // one address for the site: www.fabrickit.org goes to fabrickit.org, page for page
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.fabrickit.org" }], destination: "https://fabrickit.org/:path*", permanent: true }];
  },
};

export default nextConfig;
