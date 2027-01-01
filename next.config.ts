import type { NextConfig } from "next";

// Set by the GitHub Pages workflow, which serves the app as static files from a sub-path.
const basePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  ...(basePath && { output: "export", basePath, env: { NEXT_PUBLIC_BASE_PATH: basePath } }),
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
