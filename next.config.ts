import type { NextConfig } from "next";

const publicAppUrl = process.env.NEXT_PUBLIC_APP_URL;
const publicAppHost = publicAppUrl ? new URL(publicAppUrl).host : undefined;
const allowedOrigins = ["localhost:3000", "localhost:3001", publicAppHost].filter(
  (origin): origin is string => Boolean(origin),
);

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    '*.ngrok-free.app',
    '*.ngrok-free.dev',
    '*.trycloudflare.com',
    '*.pinggy.link',
    '*.pinggy.net',
    'localhost:3000',
    '192.168.1.12:3000',
    '192.168.1.8:3000',
  ],
  experimental: {
    serverActions: {
      allowedOrigins: [
        '*.ngrok-free.app',
        '*.ngrok-free.dev',
        '*.trycloudflare.com',
        '*.pinggy.link',
        '*.pinggy.net',
        'localhost:3000',
        'localhost:3001',
        '192.168.1.12:3000',
        '192.168.1.8:3000',
      ],
    },
  },
};

export default nextConfig;
