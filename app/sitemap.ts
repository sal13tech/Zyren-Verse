import type { MetadataRoute } from "next";
import { getTumVeri } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zyren-verse-lilac.vercel.app";
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/hakkimizda`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/iletisim`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/siparis-takip`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    const { urunler } = await getTumVeri();
    const productRoutes: MetadataRoute.Sitemap = urunler
      .filter((u) => u.aktif !== false)
      .map((u) => ({
        url: `${baseUrl}/urun/${u.slug}`,
        lastModified: u.olusturma_tarihi ? new Date(u.olusturma_tarihi) : new Date(),
        changeFrequency: "weekly",
        priority: 0.85,
      }));
    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
