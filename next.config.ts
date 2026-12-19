import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge sits on top of the Home tab on a phone-width screen.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Stops Next from guessing a parent folder as the project root.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
