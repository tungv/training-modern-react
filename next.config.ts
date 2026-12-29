import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prerender a static shell for every route and stream the rest (see
  // node_modules/next/dist/docs/app/getting-started/caching.md).
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Lets Playwright's `instant()` helper pause streaming in a production
    // build. Only ever enabled for the end-to-end test server.
    exposeTestingApiInProductionBuild: process.env.EXPOSE_TESTING_API === "1",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
