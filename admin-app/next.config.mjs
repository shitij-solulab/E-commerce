/** @type {import('next').NextConfig} */
const nextConfig = {
  // Product images come from the Fake Store API
  images: {
    remotePatterns: [{ protocol: "https", hostname: "fakestoreapi.com" }],
  },
  cacheComponents: true,
  experimental: {
    serverActions: {
      // Product images can be up to 2 MB (the store checks this too), plus room for the form fields
      bodySizeLimit: "3mb",
    },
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
