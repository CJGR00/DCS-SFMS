import type { NextConfig } from "next";

const publicAppUrl = process.env.NEXT_PUBLIC_APP_URL;
const publicAppHost = publicAppUrl ? new URL(publicAppUrl).host : undefined;
const allowedOrigins = ["localhost:3000", "localhost:3001", publicAppHost].filter(
  (origin): origin is string => Boolean(origin),
);

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'trapezoid-perjury-courier.ngrok-free.dev',
    '192.168.1.8:3000',
  ],
  experimental: {
    serverActions: {
      allowedOrigins: [
        'trapezoid-perjury-courier.ngrok-free.dev',
        'localhost:3000',
        'localhost:3001',
        '192.168.1.8:3000',
      ],
    },
  },
};

export default nextConfig;
