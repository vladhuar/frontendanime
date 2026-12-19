import type { MetadataRoute } from "next";

import { getNewsSlugs, getSlugs } from "@/lib/api";
import { LEGAL_LINKS } from "@/lib/legal";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${base}/crear`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/crear-tierlist`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/top-3x3`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/noticias`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    ...LEGAL_LINKS.map((link) => ({
      url: `${base}${link.href}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];

  const slugs = await getSlugs(3600);
  for (const item of slugs) {
    const parsed = item.updated_at ? new Date(item.updated_at) : null;
    entries.push({
      url: `${base}/donde-ver/${item.slug}`,
      lastModified: parsed && !Number.isNaN(parsed.getTime()) ? parsed : now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  const news = await getNewsSlugs(300);
  for (const item of news) {
    const parsed = item.updated_at ? new Date(item.updated_at) : null;
    entries.push({
      url: `${base}/noticias/${item.slug}`,
      lastModified: parsed && !Number.isNaN(parsed.getTime()) ? parsed : now,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  return entries;
}
