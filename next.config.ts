import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "*.cloudinary.com" },
      { protocol: "https", hostname: "www.usa.canon.com" },
      { protocol: "https", hostname: "vn.canon" },
      { protocol: "https", hostname: "ibb.co" },
    ],
    formats: ["image/webp", "image/avif"],
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },

  env: {
    PORT: "4000",
  },

  transpilePackages: ["video.js"],

  turbopack: {},
};

export default nextConfig;