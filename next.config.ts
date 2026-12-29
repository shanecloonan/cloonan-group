import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/contracts",
        destination: "/defi",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "xvjqxjakckkbfsdrntwk.supabase.co",
        pathname: "/storage/v1/object/public/brand-share/**",
      },
    ],
  },
};

export default nextConfig;
