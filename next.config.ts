import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.alias = {
        ...(config.resolve.alias ?? {}),
        exceljs: path.resolve(process.cwd(), "node_modules/exceljs/dist/exceljs.min.js"),
      };
      config.resolve.fallback = {
        ...(config.resolve.fallback ?? {}),
        fs: false,
        stream: false,
        canvas: false,
      };
    }
    return config;
  },
};

export default nextConfig;
