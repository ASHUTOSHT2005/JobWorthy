import type { NextConfig } from "next";

const nextConfig: NextConfig = process.env.NEXT_PUBLIC_LOCAL_ONLY === "1"
  ? { output:"export", trailingSlash:true }
  : {};

export default nextConfig;
