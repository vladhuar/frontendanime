import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;

// Permite usar los bindings de Cloudflare (R2, D1, Durable Objects) en `next dev`.
initOpenNextCloudflareForDev();
