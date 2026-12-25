# ZYREN VERSÉ — Proje Notları

## 🌐 Canlı ve Yerel Bağlantılar

- **Müşteri Mağazası (Vitrin):** https://zyren-verse-lilac.vercel.app
- **Admin Giriş Ekranı:** https://zyren-verse-lilac.vercel.app/admin
- **Admin Şifresi:** `zyren2026`
- **Robots.txt:** https://zyren-verse-lilac.vercel.app/robots.txt
- **Sitemap.xml:** https://zyren-verse-lilac.vercel.app/sitemap.xml
- **Yerel Önizleme:** http://localhost:3000 *(8080 proxy kullanılmaz)*
- **Code-Server (Editör):** http://localhost:8080

---

## 🎯 Proje Hakkında

- **Proje:** ZYREN VERSÉ — Takı kataloğu ve yönetim paneli
- **Tasarım / Tema:** Siyah-beyaz kuğu logosu, liquid glass, minimalist lüks estetik
- **Teknoloji:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS
- **Veritabanı:** Neon PostgreSQL (`@neondatabase/serverless`)
- **Görsel Depolama:** Vercel Blob (`@vercel/blob`)
- **Deploy:** Vercel (`velora-collection` projesi)
- **GitHub:** https://github.com/sal13tech/Zyren-Verse
- **Dil:** Türkçe arayüz ve kod yorumları

---

## ✅ Tamamlanan Aşamalar (Geldiğimiz Yer)

### 1. Veri Katmanı & Admin Panel
- Kategoriler ve ürünler için tam CRUD işlemleri.
- Neon PostgreSQL bağlantısı ve Vercel ortam değişkenleri (`DATABASE_URL` vb.).
- Admin panelinden ürün/kategori ekleme, silme, düzenleme ve JSON yedekleme/geri yükleme.

### 2. Mobil Uyum & Mağaza Cilalama
- Admin paneli ve mağaza tamamen mobil uyumlu.
- Ana sayfada en son eklenen 6 ürün (Vitrin mantığı).
- Ürün kartlarında "Hemen Sepete Ekle" butonu ve mobilde yatay kart düzeni.
- "Benzer Ürünler" modalı, Sepet ve Favoriler panellerine "Tümünü Ekle / Temizle" gibi UX özellikleri.
- Logo şeffaflaştırıldı, hero logosu büyütüldü.

### 3. Görsel Yükleme (Vercel Blob)
- `app/api/yukle/route.ts` üzerinden `@vercel/blob` entegrasyonu tamamlandı.
- Admin panelinde "Tıkla ve bir fotoğraf seç (Otomatik sıkıştırılır)" alanı çalışıyor.
- Yüklenen görselin URL'si ürün kaydına yazılıyor.

### 4. Termux + Code-Server Geliştirme Ortamı
- Termux üzerinden `code-server` kurulumu yapıldı.
- Code-server içindeki Linux ortamına Node.js `v20.20.2` ve npm `10.8.2` kuruldu.
- `npm install` ile tüm bağımlılıklar yüklendi, TypeScript hataları **0**'a indirildi.
- `ayarlar/page.tsx` içindeki `<style jsx>` hatası `<style>` olarak düzeltildi.
- `next.config.ts` içine `allowedDevOrigins: ["127.0.0.1", "localhost"]` eklendi.
- `.env.local` dosyasına `DATABASE_URL` eklenerek yerel önizlemenin canlı veriyi görmesi sağlandı.
- `Ctrl + Shift + B` için `.vscode/tasks.json` PowerShell'den Termux uyumlu `bash` görevine çevrildi (commit: `Zyren Verse update`).
- Git kullanıcı bilgileri ayarlandı (`sal13tech` / `ikalayci963@gmail.com`).

### 5. SEO & Google Search Console
- `app/layout.tsx` içine gelişmiş metadata eklendi (title, description, keywords, robots, openGraph, twitter).
- `app/robots.ts` ve `app/sitemap.ts` oluşturuldu (`sitemaps.ts` yazım hatası düzeltildi).
- Google Search Console mülkü doğrulandı (`public/google191968b88db561d6.html`).
- `sitemap.xml` Google'a gönderildi ve **Başarılı** durumda.
- **Sonuç:** Google'da "zyren verse" aramasında site ilk sırada çıkmaya başladı. 🎉
- Cloudflare/Cloudinary geçişi değerlendirildi; mevcut Vercel + Blob düzeninin sorunsuz çalışması nedeniyle vazgeçildi.

---

## 🚧 Sıradaki Aşamalar (Yapılacaklar)

### 1. SEO Görünümünü Tamamlama (Hemen Sıradaki)
- [ ] `app/layout.tsx` içine `zyren-logo.png` ve `favicon.ico` tanımlarını eklemek.
- [ ] OpenGraph / Twitter görselini logo yapmak.
- [ ] Schema.org (`WebSite` + `JewelryStore`) JSON-LD eklemek.
- [ ] Push → Vercel Ready → Search Console'da tekrar indeksleme istemek.
- **Amaç:** Google sonuçlarında "Vercel" yerine marka adının ve logonun görünmesi.

### 2. Sepet + WhatsApp Sipariş Sistemi
- [ ] `contexts/StoreContext.tsx` ve `lib/types.ts` üzerinden sepet mantığını (ekle, çıkar, adet güncelle, temizle, `localStorage` kalıcılığı) netleştirmek.
- [ ] Sepet paneli veya `/sepet` sayfası (ürünler, adet, ara toplam, toplam tutar).
- [ ] Sipariş formu: Ad Soyad, Telefon, Adres, Sipariş Notu.
- [ ] "WhatsApp ile Siparişi Gönder" butonu (`https://wa.me/905...?text=...`).
- [ ] Admin `Ayarlar` sayfasına "WhatsApp Numarası" alanı eklemek.
- [ ] (Opsiyonel) Siparişleri Neon'da `siparisler` tablosuna kaydetmek.
- **Amaç:** Sanal POS/kargo entegrasyonu olmadan hızlıca sipariş almaya başlamak.

### 3. Ürün Sayfaları & İleri SEO
- [ ] Her ürün için `/urunler/[slug]` dinamik sayfası.
- [ ] `generateMetadata` ile ürüne özel başlık, açıklama ve görsel.
- [ ] `sitemap.ts` içine tüm ürün URL'lerini otomatik eklemek.
- [ ] Instagram bio'ya canlı site linkini eklemek.
- [ ] Ürün açıklamalarına doğal anahtar kelimeler eklemek (`kuğu kolye`, `gümüş küpe`, `zamansız takı`).

### 4. Uzun Vadeli Hedefler
- [ ] `zyrenverse.com` alan adını alıp Vercel'e bağlamak (301 yönlendirme + Search Console adres değişikliği).
- [ ] Vercel proje adını `velora-collection` yerine `zyren-verse` yapmak.
- [ ] Kişisel portfolyo sitesi (`sal13tech-portfolio`) oluşturmak.
- [ ] Tek seferlik müşteri işleri için hazır şablon + sözleşme taslağı hazırlamak.
- [ ] İlk müşteri/referans işini almak (butik, takıcı, ajans taşeronluğu).

---

## 🛠️ Teknik Notlar

- **Klasör kuralı:** `lib/` ve `contexts/` app'in kardeşi.
- **Cache Components:** `next.config.ts` içinde KAPALI.
- **Env var:** Yerelde `.env.local`, canlıda Vercel Environment Variables (Neon + Vercel Blob).
- **Font uyarısı:** Local'de Manrope/Cormorant Garamond indirilemeyebilir (fallback); canlıda sorun beklenmez.
- **Yaş/Yasal Not:** 18 yaş altı olduğumuz için ileride müşteri işlerinde sözleşme/fatura süreçlerinde veli desteği gerekecek.

---

Son güncelleme: 25 Aralık 2026