import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  experimental: {
    // Photo uploads go through a server action; the default limit is 1 MB.
    serverActions: { bodySizeLimit: "11mb" },
  },
  async redirects() {
    return [
      {
        source: "/spaces/farmhouse",
        destination: "/spaces/farmhouse-side-one",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
