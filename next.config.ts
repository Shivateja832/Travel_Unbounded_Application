import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep builds isolated from unrelated package-lock files in parent folders.
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
