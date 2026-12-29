import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
