import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // ✅ Allow uploads up to 5MB (or 10mb, etc.)
      bodySizeLimit: "5mb",
    },
  },
};
export default nextConfig;
