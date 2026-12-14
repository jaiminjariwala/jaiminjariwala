import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  productionBrowserSourceMaps: false,
  async redirects() {
    // Safari may still request the previous portfolio's flower icons.
    return ["/favicon-192.png", "/favicon-curls-light.png", "/favicon-curls-dark.png", "/favicon-curls.svg"]
      .map(source => ({ source, destination: "/jaimin-frog.png", permanent: false }));
  },
};
export default config;
