import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  output: "standalone",
  turbopack: {
    // node_modules is a junction to the main checkout; keep the resolution
    // root at the workspace parent so the junctioned package stays in-root.
    root: "C:/Users/Elliot/DataWyse/workspace",
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
