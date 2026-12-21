import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Las portadas se sirven directamente desde el CDN de AniList o vía
  // /api/image-proxy (canvas same-origin); no usar el optimizador de Next.
  images: { unoptimized: true },
};

export default nextConfig;

// Permite usar los bindings de Cloudflare (R2, D1, Durable Objects) en `next dev`.
initOpenNextCloudflareForDev();
