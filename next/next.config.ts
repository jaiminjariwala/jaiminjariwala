import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return [{source: "/opengraph-image", destination: "/opengraph-image.png", permanent: true}];
  },
};

export default nextConfig;
