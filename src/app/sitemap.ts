import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/seo";
import { getPublicSiteData } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  const site = await getPublicSiteData();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${origin}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${origin}/products`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${origin}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/car-engine-heads`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${origin}/diesel-engine-heads`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${origin}/our-work`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${origin}/repair-enquiry`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${origin}/workshop`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${origin}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${origin}/repair-tracking`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = site.services.map((srv) => ({
    url: `${origin}/services/${srv.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = site.products.map((prod) => ({
    url: `${origin}/products/${prod.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...serviceRoutes, ...productRoutes];
}
