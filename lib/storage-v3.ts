import { getSql } from "./db";
import type { Kupon, Siparis, SiparisKalemi, UrunYorumu } from "./types";

const g = globalThis as unknown as {
  zyrenKuponlar?: Kupon[];
  zyrenSiparisler?: Siparis[];
  zyrenYorumlar?: UrunYorumu[];
  zyrenBulten?: string[];
};

function memKuponlar(): Kupon[] {
  if (!g.zyrenKuponlar) {
    g.zyrenKuponlar = [
      { kod: "ZYREN10", yuzde: 10, aciklama: "Zyren Versé %10 indirim", aktif: true },
      { kod: "HOSGELDIN15", yuzde: 15, aciklama: "İlk siparişe özel %15 indirim", aktif: true },
    ];
  }
  return g.zyrenKuponlar;
}

function memSiparisler(): Siparis[] {
  if (!g.zyrenSiparisler) g.zyrenSiparisler = [];
  return g.zyrenSiparisler;
}

function memYorumlar(): UrunYorumu[] {
  if (!g.zyrenYorumlar) {
    g.zyrenYorumlar = [
      {
        id: 1,
        urun_id: "urun-odile-kolye",
        yazar_adi: "Elif K.",
        puan: 5,
        yorum: "Paketlemesi çok şıktı, kuğu detayı gerçekten çok zarif duruyor.",
        olusturma_tarihi: new Date().toISOString(),
      },
    ];
  }
  return g.zyrenYorumlar;
}

// --- KUPONLAR ---
export async function getKuponlar(): Promise<Kupon[]> {
  const sql = getSql();
  if (!sql) return [...memKuponlar()];
  const rows = await sql`SELECT kod, yuzde::int AS yuzde, aciklama, aktif FROM kuponlar ORDER BY olusturma_tarihi DESC`;
  return rows as unknown as Kupon[];
}

export async function ekleKupon(kod: string, yuzde: number, aciklama = ""): Promise<Kupon> {
  const temizKod = kod.trim().toUpperCase();
  const sql = getSql();
  if (!sql) {
    const yeni: Kupon = { kod: temizKod, yuzde, aciklama, aktif: true };
    memKuponlar().unshift(yeni);
    return yeni;
  }
  const rows = await sql`
    INSERT INTO kuponlar (kod, yuzde, aciklama, aktif)
    VALUES (${temizKod}, ${yuzde}, ${aciklama}, TRUE)
    ON CONFLICT (kod) DO UPDATE SET yuzde = EXCLUDED.yuzde, aciklama = EXCLUDED.aciklama, aktif = TRUE
    RETURNING kod, yuzde::int AS yuzde, aciklama, aktif
  `;
  return rows[0] as unknown as Kupon;
}

export async function silKupon(kod: string): Promise<boolean> {
  const temizKod = kod.trim().toUpperCase();
  const sql = getSql();
  if (!sql) {
    const list = memKuponlar();
    const idx = list.findIndex((k) => k.kod === temizKod);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }
  const rows = await sql`DELETE FROM kuponlar WHERE kod = ${temizKod} RETURNING kod`;
  return rows.length > 0;
}

export async function dogrulaKupon(kod: string): Promise<Kupon | null> {
  const temizKod = kod.trim().toUpperCase();
  const sql = getSql();
  if (!sql) {
    return memKuponlar().find((k) => k.kod === temizKod && k.aktif) ?? null;
  }
  const rows = await sql`SELECT kod, yuzde::int AS yuzde, aciklama, aktif FROM kuponlar WHERE kod = ${temizKod} AND aktif = TRUE LIMIT 1`;
  return rows.length > 0 ? (rows[0] as unknown as Kupon) : null;
}

// --- SİPARİŞLER ---
export async function olusturSiparis(veri: {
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
}): Promise<Siparis> {
  const id = `ZV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const sql = getSql();
  if (!sql) {
    const yeni: Siparis = {
      id,
      ...veri,
      durum: "Yeni",
      olusturma_tarihi: new Date().toISOString(),
    };
    memSiparisler().unshift(yeni);
    return yeni;
  }
  const rows = await sql`
    INSERT INTO siparisler (id, musteri_adi, telefon, sehir, adres, hediye_paketi, hediye_notu, kupon_kodu, indirim_tutari, toplam_tutar, kalemler_json, durum)
    VALUES (${id}, ${veri.musteri_adi}, ${veri.telefon}, ${veri.sehir}, ${veri.adres}, ${veri.hediye_paketi}, ${veri.hediye_notu}, ${veri.kupon_kodu}, ${veri.indirim_tutari}, ${veri.toplam_tutar}, ${JSON.stringify(veri.kalemler_json)}::jsonb, 'Yeni')
    RETURNING id, musteri_adi, telefon, sehir, adres, hediye_paketi, hediye_notu, kupon_kodu, indirim_tutari::float AS indirim_tutari, toplam_tutar::float AS toplam_tutar, kalemler_json, durum, olusturma_tarihi
  `;
  return rows[0] as unknown as Siparis;
}

export async function getSiparisler(): Promise<Siparis[]> {
  const sql = getSql();
  if (!sql) return [...memSiparisler()];
  const rows = await sql`
    SELECT id, musteri_adi, telefon, sehir, adres, hediye_paketi, hediye_notu, kupon_kodu,
           indirim_tutari::float AS indirim_tutari, toplam_tutar::float AS toplam_tutar,
           kalemler_json, durum, olusturma_tarihi
    FROM siparisler
    ORDER BY olusturma_tarihi DESC
  `;
  return rows as unknown as Siparis[];
}

export async function guncelleSiparisDurumu(id: string, durum: string): Promise<boolean> {
  const sql = getSql();
  if (!sql) {
    const s = memSiparisler().find((x) => x.id === id);
    if (!s) return false;
    s.durum = durum;
    return true;
  }
  const rows = await sql`UPDATE siparisler SET durum = ${durum} WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

// --- YORUMLAR ---
export async function getUrunYorumlari(urunId: string): Promise<UrunYorumu[]> {
  const sql = getSql();
  if (!sql) return memYorumlar().filter((y) => y.urun_id === urunId);
  const rows = await sql`
    SELECT id::int AS id, urun_id, yazar_adi, puan::int AS puan, yorum, olusturma_tarihi
    FROM yorumlar
    WHERE urun_id = ${urunId}
    ORDER BY olusturma_tarihi DESC
  `;
  return rows as unknown as UrunYorumu[];
}

export async function ekleYorum(urunId: string, yazarAdi: string, puan: number, yorum: string): Promise<UrunYorumu> {
  const sql = getSql();
  if (!sql) {
    const yeni: UrunYorumu = {
      id: Date.now(),
      urun_id: urunId,
      yazar_adi: yazarAdi.trim(),
      puan,
      yorum: yorum.trim(),
      olusturma_tarihi: new Date().toISOString(),
    };
    memYorumlar().unshift(yeni);
    return yeni;
  }
  const rows = await sql`
    INSERT INTO yorumlar (urun_id, yazar_adi, puan, yorum)
    VALUES (${urunId}, ${yazarAdi.trim()}, ${puan}, ${yorum.trim()})
    RETURNING id::int AS id, urun_id, yazar_adi, puan::int AS puan, yorum, olusturma_tarihi
  `;
  return rows[0] as unknown as UrunYorumu;
}

// --- BÜLTEN ---
export async function kaydetBulten(eposta: string): Promise<void> {
  const temiz = eposta.trim().toLowerCase();
  const sql = getSql();
  if (!sql) {
    if (!g.zyrenBulten) g.zyrenBulten = [];
    if (!g.zyrenBulten.includes(temiz)) g.zyrenBulten.push(temiz);
    return;
  }
  await sql`
    INSERT INTO bulten_aboneleri (eposta)
    VALUES (${temiz})
    ON CONFLICT (eposta) DO NOTHING
  `;
}
