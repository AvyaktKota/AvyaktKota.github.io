/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Static HTML export: emits a self-contained `out/` folder that GitHub Pages
  // can serve directly (no Node server, no serverless functions).
  output: "export",

  // The Image Optimization API needs a server, which a static export does not
  // have. We do not use next/image anyway, but this keeps export valid.
  images: {
    unoptimized: true,
  },

  // Deployed as a GitHub user site (AvyaktKota.github.io), which serves at the
  // domain root, so no basePath/assetPrefix is required.
};

export default nextConfig;
