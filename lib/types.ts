export interface Kategori {
  id: string;
  isim: string;
  slug: string;
  aciklama: string;
  sira: number;
}

export interface Urun {
  id: string;
  isim: string;
  slug: string;
  kategori_id: string;
  fiyat: number;
  stok: number;
  sembol: string;
  aciklama: string;
  gorsel_url: string | null;
  shopier_url: string | null;
  one_cikan: boolean;
  aktif: boolean;
  olusturma_tarihi?: string;
}

export interface MagazaVerisi {
  kategoriler: Kategori[];
  urunler: Urun[];
  veritabaniBagli: boolean;
}

export interface GunlukZiyaret {
  tarih: string;
  etiket: string;
  sayi: number;
}

export interface ZiyaretIstatistikleri {
  bugun: number;
  son7Gun: number;
  toplam: number;
  sonGunler: GunlukZiyaret[];
  veritabaniBagli: boolean;
}

export interface Kupon {
  kod: string;
  yuzde: number;
  aciklama: string;
  aktif: boolean;
}

export interface SiparisKalemi {
  urunId: string;
  isim: string;
  adet: number;
  fiyat: number;
}

export interface Siparis {
  id: string;
  musteri_adi: string;
  telefon: string;
  sehir: string;
  adres: string;
  hediye_paketi: boolean;
  hediye_notu: string;
  kupon_kodu: string | null;
  indirim_tutari: number;
  toplam_tutar: number;
  kalemler_json: SiparisKalemi[];
  durum: string;
  olusturma_tarihi: string;
}

export interface UrunYorumu {
  id: number;
  urun_id: string;
  yazar_adi: string;
  puan: number;
  yorum: string;
  olusturma_tarihi: string;
}
