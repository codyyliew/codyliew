import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localtest.me", "*.localtest.me"],
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
