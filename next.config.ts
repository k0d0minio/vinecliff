import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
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
