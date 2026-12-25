-- Zyren Versé v3 - Tam Teşekküllü Neon PostgreSQL Şeması
-- Neon SQL Editor ekranına yapıştırıp "Run" diyerek çalıştırabilirsin.

CREATE TABLE IF NOT EXISTS kategoriler (
  id TEXT PRIMARY KEY,
  isim TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  aciklama TEXT DEFAULT '',
  sira INTEGER NOT NULL DEFAULT 0,
  olusturma_tarihi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS urunler (
  id TEXT PRIMARY KEY,
  isim TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  kategori_id TEXT NOT NULL REFERENCES kategoriler(id) ON DELETE RESTRICT,
  fiyat NUMERIC(10, 2) NOT NULL DEFAULT 0,
  stok INTEGER NOT NULL DEFAULT 0,
  sembol TEXT DEFAULT '◈',
  aciklama TEXT DEFAULT '',
  gorsel_url TEXT,
  shopier_url TEXT,
  one_cikan BOOLEAN NOT NULL DEFAULT FALSE,
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  olusturma_tarihi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sayfa_goruntulemeleri (
  id BIGSERIAL PRIMARY KEY,
  sayfa_yolu TEXT NOT NULL DEFAULT '/',
  ziyaretci_anahtari TEXT,
  referrer TEXT,
  olusturma_tarihi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_goruntuleme_tarih
  ON sayfa_goruntulemeleri (olusturma_tarihi DESC);

CREATE TABLE IF NOT EXISTS kuponlar (
  kod TEXT PRIMARY KEY,
  yuzde INTEGER NOT NULL CHECK (yuzde > 0 AND yuzde <= 90),
  aciklama TEXT DEFAULT '',
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  olusturma_tarihi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS siparisler (
  id TEXT PRIMARY KEY,
  musteri_adi TEXT NOT NULL,
  telefon TEXT NOT NULL,
  sehir TEXT NOT NULL,
  adres TEXT NOT NULL,
  hediye_paketi BOOLEAN NOT NULL DEFAULT FALSE,
  hediye_notu TEXT DEFAULT '',
  kupon_kodu TEXT,
  indirim_tutari NUMERIC(10, 2) NOT NULL DEFAULT 0,
  toplam_tutar NUMERIC(10, 2) NOT NULL DEFAULT 0,
  kalemler_json JSONB NOT NULL,
  durum TEXT NOT NULL DEFAULT 'Yeni',
  olusturma_tarihi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS yorumlar (
  id BIGSERIAL PRIMARY KEY,
  urun_id TEXT NOT NULL REFERENCES urunler(id) ON DELETE CASCADE,
  yazar_adi TEXT NOT NULL,
  puan INTEGER NOT NULL CHECK (puan >= 1 AND puan <= 5),
  yorum TEXT NOT NULL,
  olusturma_tarihi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bulten_aboneleri (
  id BIGSERIAL PRIMARY KEY,
  eposta TEXT NOT NULL UNIQUE,
  olusturma_tarihi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Başlangıç Kategorileri
INSERT INTO kategoriler (id, isim, slug, aciklama, sira) VALUES
  ('kolyeler', 'Kolyeler', 'kolyeler', 'Günlük şıklık için zamansız kolye tasarımları', 1),
  ('kupeler', 'Küpeler', 'kupeler', 'Minimalist ve ışıltılı küpe modelleri', 2),
  ('bileklikler', 'Bileklikler', 'bileklikler', 'Zarif zincir ve karakter sahibi bileklikler', 3),
  ('yuzukler', 'Yüzükler', 'yuzukler', 'Her kombine uyum sağlayan ince yüzükler', 4),
  ('saatler', 'Saatler', 'saatler', 'Klasik çizgide modern saat koleksiyonu', 5)
ON CONFLICT (id) DO NOTHING;

-- Başlangıç Ürünleri
INSERT INTO urunler (id, isim, slug, kategori_id, fiyat, stok, sembol, aciklama, gorsel_url, one_cikan, aktif) VALUES
  ('urun-odile-kolye', 'Odile İkili Kuğu Kolye', 'odile-ikili-kugu-kolye', 'kolyeler', 749, 10, '🦢', 'Siyah ve beyaz taşlı iki kuğunun kalp formunda buluştuğu imza Zyren Versé kolyesi.', '/urunler/odile-siyah-beyaz-ikili-kugu.jpg', TRUE, TRUE),
  ('urun-kugu-kolye', 'Kristal Kuğu Kolye', 'kristal-kugu-kolye', 'kolyeler', 699, 10, '🦢', 'Markiz kesim berrak beyaz taşlarla işlenmiş, zarif gümüş tonlu tek kuğu kolye.', '/urunler/kugu-beyaz-kristal.jpg', TRUE, TRUE),
  ('urun-aurora-pembe-kugu', 'Aurora Pembe İkili Kuğu Kolye', 'aurora-pembe-ikili-kugu-kolye', 'kolyeler', 749, 10, '🦢', 'Soft pembe ve beyaz markiz taşların uyumuyla tasarlanmış çift kuğu kolye.', '/urunler/aurora-pembe-beyaz-ikili-kugu.jpg', TRUE, TRUE),
  ('urun-lila-kugu-kolye', 'Lila Kristal Kuğu Kolye', 'lila-kristal-kugu-kolye', 'kolyeler', 699, 10, '🦢', 'Ametist ve lila tonlu markiz taşlarla ışıltılı duruş sunan zarif kuğu kolye.', '/urunler/lila-kristal-kugu-kolye.jpg', TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Başlangıç İndirim Kuponları
INSERT INTO kuponlar (kod, yuzde, aciklama, aktif) VALUES
  ('ZYREN10', 10, 'Zyren Versé %10 sepette indirim', TRUE),
  ('HOSGELDIN15', 15, 'İlk siparişe özel %15 indirim', TRUE)
ON CONFLICT (kod) DO NOTHING;

-- Örnek Değerlendirmeler
INSERT INTO yorumlar (urun_id, yazar_adi, puan, yorum) VALUES
  ('urun-odile-kolye', 'Elif K.', 5, 'Paketlemesi çok şıktı, kuğu detayı gerçekten çok zarif duruyor.'),
  ('urun-kugu-kolye', 'Zeynep A.', 5, 'Işıltısı ve kuğu detayı gerçekten çok zarif duruyor, herkese tavsiye ederim.')
ON CONFLICT DO NOTHING;
