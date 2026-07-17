import type { NextConfig } from "next";

const publicAppUrl = process.env.NEXT_PUBLIC_APP_URL;
const publicAppHost = publicAppUrl ? new URL(publicAppUrl).host : undefined;
const allowedOrigins = ["localhost:3000", "localhost:3001", publicAppHost].filter(
  (origin): origin is string => Boolean(origin),
);

const nextConfig: NextConfig = {
  allowedDevOrigins: allowedOrigins,
  experimental: {
    serverActions: {
      allowedOrigins,
    },
  },
};

export default nextConfig;
