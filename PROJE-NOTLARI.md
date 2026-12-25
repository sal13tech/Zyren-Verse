# Zyren Versé — Proje Notları

## Tamamlananlar
- Minimalist siyah-beyaz vitrin ve kuğu logosu (`public/zyren-logo.svg`, `components/SwanLogo.tsx`)
- Neon PostgreSQL şeması + bellek içi otomatik fallback (`sql/schema.sql`, `lib/storage.ts`)
- Sayfa Görüntüleme Takibi / Ziyaretçi İstatistikleri:
  - `sayfa_goruntulemeleri` tablosu
  - `app/api/goruntuleme/route.ts` API ucu (GET istatistik, POST kayıt)
  - `components/Storefront.tsx` içinde oturum bazlı `useEffect`
  - Admin Dashboard'da *Bugünkü Ziyaret*, *Son 7 Gün*, *Toplam Ziyaret* kartları ve 7 günlük trafik grafiği
- Ürünler sayfasındaki `arama`, `setArama`, `filtreKategori`, `setFiltreKategori` filtreleme state'leri
- SEO için `app/sitemap.ts` ve `app/robots.ts`

## Sıradaki Önerilen Adımlar
1. Gerçek ürün görsellerini Vercel Blob'a yükleyip admin panelinden `Görsel URL` alanına girmek
2. Shopier ürün linklerini her ürünün `Shopier Ürün Linki` alanına tanımlamak
3. Google Search Console'a `/sitemap.xml` dosyasını göndermek
