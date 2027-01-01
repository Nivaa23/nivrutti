import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The homepage was previewed at /concept before it went live.
    return [{ source: "/concept", destination: "/", permanent: false }];
  },
};

export default nextConfig;
