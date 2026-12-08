import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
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
