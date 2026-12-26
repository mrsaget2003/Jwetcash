import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pas de badge « N » Next.js en bas de page pendant `next dev`.
  devIndicators: false,
};

export default nextConfig;
