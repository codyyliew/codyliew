import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localtest.me", "*.localtest.me"],
  output: "export",
  images: { unoptimized: true },
  experimental: { agentUpgrade: "security" },
};

export default nextConfig;
