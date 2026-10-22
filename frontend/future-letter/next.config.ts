import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localtest.me", "*.localtest.me"],
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
