import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site → `out/` directory, deployable to any static host
  // (Cloudflare Pages, Netlify, GitHub Pages, S3, …). No Node.js server at runtime.
  output: "export",

  // `/about/` → `out/about/index.html`. Works identically on Cloudflare Pages and Netlify
  // and avoids redirect hops between `/about` and `/about/`.
  trailingSlash: true,

  // The default image optimizer needs a server. Images are optimised at build time instead
  // (`npm run images`) and rendered through `components/shared/ResponsiveImage`.
  images: { unoptimized: true },

  reactStrictMode: true,

  // Security headers cannot be set here with `output: "export"` — see `public/_headers`.

  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
