import type { Kategori, Urun } from "./types";

export const SEED_KATEGORILER: Kategori[] = [
  {
    id: "kolyeler",
    isim: "Kolyeler",
    slug: "kolyeler",
    aciklama: "Günlük şıklık için zamansız kuğu kolye tasarımları",
    sira: 1,
  },
  {
    id: "kupeler",
    isim: "Küpeler",
    slug: "kupeler",
    aciklama: "Minimalist ve ışıltılı küpe modelleri",
    sira: 2,
  },
  {
    id: "bileklikler",
    isim: "Bileklikler",
    slug: "bileklikler",
    aciklama: "Zarif zincir ve karakter sahibi bileklikler",
    sira: 3,
  },
  {
    id: "yuzukler",
    isim: "Yüzükler",
    slug: "yuzukler",
    aciklama: "Her kombine uyum sağlayan ince yüzükler",
    sira: 4,
  },
  {
    id: "saatler",
    isim: "Saatler",
    slug: "saatler",
    aciklama: "Klasik çizgide modern saat koleksiyonu",
    sira: 5,
  },
];

export const SEED_URUNLER: Urun[] = [
  {
    id: "urun-odile-kolye",
    isim: "Odile İkili Kuğu Kolye",
    slug: "odile-ikili-kugu-kolye",
    kategori_id: "kolyeler",
    fiyat: 749,
    stok: 10,
    sembol: "🦢",
    aciklama: "Siyah ve beyaz taşlı iki kuğunun kalp formunda buluştuğu imza Zyren Versé kolyesi.",
    gorsel_url: "/urunler/odile-siyah-beyaz-ikili-kugu.jpg",
    shopier_url: null,
    one_cikan: true,
    aktif: true,
  },
  {
    id: "urun-kugu-kolye",
    isim: "Kristal Kuğu Kolye",
    slug: "kristal-kugu-kolye",
    kategori_id: "kolyeler",
    fiyat: 699,
    stok: 10,
    sembol: "🦢",
    aciklama: "Markiz kesim berrak beyaz taşlarla işlenmiş, zarif gümüş tonlu tek kuğu kolye.",
    gorsel_url: "/urunler/kugu-beyaz-kristal.jpg",
    shopier_url: null,
    one_cikan: true,
    aktif: true,
  },
  {
    id: "urun-aurora-pembe-kugu",
    isim: "Aurora Pembe İkili Kuğu Kolye",
    slug: "aurora-pembe-ikili-kugu-kolye",
    kategori_id: "kolyeler",
    fiyat: 749,
    stok: 10,
    sembol: "🦢",
    aciklama: "Soft pembe ve beyaz markiz taşların uyumuyla tasarlanmış çift kuğu kolye.",
    gorsel_url: "/urunler/aurora-pembe-beyaz-ikili-kugu.jpg",
    shopier_url: null,
    one_cikan: true,
    aktif: true,
  },
  {
    id: "urun-lila-kugu-kolye",
    isim: "Lila Kristal Kuğu Kolye",
    slug: "lila-kristal-kugu-kolye",
    kategori_id: "kolyeler",
    fiyat: 699,
    stok: 10,
    sembol: "🦢",
    aciklama: "Ametist ve lila tonlu markiz taşlarla ışıltılı duruş sunan zarif kuğu kolye.",
    gorsel_url: "/urunler/lila-kristal-kugu-kolye.jpg",
    shopier_url: null,
    one_cikan: true,
    aktif: true,
  },
];

export function slugify(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
