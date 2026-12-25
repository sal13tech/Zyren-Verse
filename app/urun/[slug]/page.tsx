import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTumVeri } from "@/lib/storage";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { urunler } = await getTumVeri();
  const urun = urunler.find((u) => u.slug === slug && u.aktif !== false);
  if (!urun) {
    return { title: "Ürün Bulunamadı | Zyren Versé" };
  }
  return {
    title: `${urun.isim} | Zyren Versé`,
    alternates: { canonical: `/urun/${urun.slug}` },
    description: urun.aciklama || `${urun.isim} — Zyren Versé minimalist takı ve aksesuar koleksiyonu.`,
    openGraph: {
      title: `${urun.isim} — Zyren Versé`,
      description: urun.aciklama,
      images: urun.gorsel_url ? [{ url: urun.gorsel_url }] : undefined,
    },
  };
}

export default async function UrunDetayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { urunler, kategoriler } = await getTumVeri();
  const urun = urunler.find((u) => u.slug === slug && u.aktif !== false);
  if (!urun) {
    notFound();
  }

  const kategori = kategoriler.find((k) => k.id === urun.kategori_id);
  const benzerUrunler = urunler
    .filter((u) => u.aktif !== false && u.id !== urun.id)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: urun.isim,
    description: urun.aciklama,
    image: urun.gorsel_url || undefined,
    brand: { "@type": "Brand", name: "Zyren Versé" },
    offers: {
      "@type": "Offer",
      priceCurrency: "TRY",
      price: Number(urun.fiyat),
      availability: urun.stok > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient urun={urun} kategori={kategori} benzerUrunler={benzerUrunler} />
    </>
  );
}
