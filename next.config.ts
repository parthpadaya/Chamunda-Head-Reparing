import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.local", "192.168.*", "10.*", "172.16.*"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
