import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["react-map-gl", "maplibre-gl"],
  turbopack: {
    rules: {
      "*.geojson": {
        loaders: ["json-loader"],
        as: "*.json",
      },
    },
  },
};

export default nextConfig;
