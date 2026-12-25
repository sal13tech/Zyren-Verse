import { getSql } from "./db";
import { SEED_KATEGORILER, SEED_URUNLER, slugify } from "./seed";
import type { Kategori, MagazaVerisi, Urun, ZiyaretIstatistikleri } from "./types";

// DATABASE_URL tanımlı değilken yerel geliştirme için bellek içi yedek depo
const globalForMemory = globalThis as unknown as {
  zyrenKategoriler?: Kategori[];
  zyrenUrunler?: Urun[];
  zyrenZiyaretler?: { sayfa_yolu: string; olusturma_tarihi: string }[];
};

function getMemoryKategoriler(): Kategori[] {
  if (!globalForMemory.zyrenKategoriler) {
    globalForMemory.zyrenKategoriler = [...SEED_KATEGORILER];
  }
  return globalForMemory.zyrenKategoriler;
}

function getMemoryUrunler(): Urun[] {
  if (!globalForMemory.zyrenUrunler) {
    globalForMemory.zyrenUrunler = [...SEED_URUNLER];
  }
  return globalForMemory.zyrenUrunler;
}

function getMemoryZiyaretler() {
  if (!globalForMemory.zyrenZiyaretler) {
    globalForMemory.zyrenZiyaretler = [];
  }
  return globalForMemory.zyrenZiyaretler;
}

export async function getTumVeri(): Promise<MagazaVerisi> {
  const sql = getSql();
  if (!sql) {
    return {
      kategoriler: [...getMemoryKategoriler()].sort((a, b) => a.sira - b.sira),
      urunler: [...getMemoryUrunler()],
      veritabaniBagli: false,
    };
  }

  const [kategorilerRows, urunlerRows] = await Promise.all([
    sql`SELECT id, isim, slug, aciklama, sira FROM kategoriler ORDER BY sira ASC, isim ASC`,
    sql`SELECT id, isim, slug, kategori_id, fiyat::float AS fiyat, stok::int AS stok, sembol, aciklama, gorsel_url, shopier_url, one_cikan, aktif, olusturma_tarihi FROM urunler ORDER BY one_cikan DESC, olusturma_tarihi DESC`,
  ]);

  return {
    kategoriler: kategorilerRows as unknown as Kategori[],
    urunler: urunlerRows as unknown as Urun[],
    veritabaniBagli: true,
  };
}

export async function ekleUrun(girdi: Omit<Urun, "id" | "slug"> & { slug?: string }): Promise<Urun> {
  const slug = girdi.slug?.trim() || slugify(girdi.isim);
  const id = `urun-${slug}-${Date.now().toString(36)}`;
  const yeni: Urun = {
    id,
    isim: girdi.isim.trim(),
    slug,
    kategori_id: girdi.kategori_id,
    fiyat: Number(girdi.fiyat) || 0,
    stok: Number(girdi.stok) || 0,
    sembol: girdi.sembol?.trim() || "◈",
    aciklama: girdi.aciklama?.trim() || "",
    gorsel_url: girdi.gorsel_url?.trim() || null,
    shopier_url: girdi.shopier_url?.trim() || null,
    one_cikan: Boolean(girdi.one_cikan),
    aktif: girdi.aktif !== false,
  };

  const sql = getSql();
  if (!sql) {
    getMemoryUrunler().unshift(yeni);
    return yeni;
  }

  const rows = await sql`
    INSERT INTO urunler (id, isim, slug, kategori_id, fiyat, stok, sembol, aciklama, gorsel_url, shopier_url, one_cikan, aktif)
    VALUES (${yeni.id}, ${yeni.isim}, ${yeni.slug}, ${yeni.kategori_id}, ${yeni.fiyat}, ${yeni.stok}, ${yeni.sembol}, ${yeni.aciklama}, ${yeni.gorsel_url}, ${yeni.shopier_url}, ${yeni.one_cikan}, ${yeni.aktif})
    RETURNING id, isim, slug, kategori_id, fiyat::float AS fiyat, stok::int AS stok, sembol, aciklama, gorsel_url, shopier_url, one_cikan, aktif, olusturma_tarihi
  `;
  return rows[0] as unknown as Urun;
}

export async function guncelleUrun(id: string, veri: Partial<Urun>): Promise<Urun | null> {
  const sql = getSql();
  if (!sql) {
    const liste = getMemoryUrunler();
    const index = liste.findIndex((u) => u.id === id);
    if (index === -1) return null;
    liste[index] = { ...liste[index], ...veri, id };
    return liste[index];
  }

  const mevcutRows = await sql`SELECT * FROM urunler WHERE id = ${id} LIMIT 1`;
  if (mevcutRows.length === 0) return null;
  const m = mevcutRows[0];

  const isim = veri.isim?.trim() ?? String(m.isim);
  const kategori_id = veri.kategori_id ?? String(m.kategori_id);
  const fiyat = veri.fiyat !== undefined ? Number(veri.fiyat) : Number(m.fiyat);
  const stok = veri.stok !== undefined ? Number(veri.stok) : Number(m.stok);
  const sembol = veri.sembol?.trim() ?? String(m.sembol ?? "◈");
  const aciklama = veri.aciklama?.trim() ?? String(m.aciklama ?? "");
  const gorsel_url = veri.gorsel_url !== undefined ? (veri.gorsel_url || null) : (m.gorsel_url as string | null);
  const shopier_url = veri.shopier_url !== undefined ? (veri.shopier_url || null) : (m.shopier_url as string | null);
  const one_cikan = veri.one_cikan !== undefined ? Boolean(veri.one_cikan) : Boolean(m.one_cikan);
  const aktif = veri.aktif !== undefined ? Boolean(veri.aktif) : Boolean(m.aktif);

  const rows = await sql`
    UPDATE urunler
    SET isim = ${isim},
        kategori_id = ${kategori_id},
        fiyat = ${fiyat},
        stok = ${stok},
        sembol = ${sembol},
        aciklama = ${aciklama},
        gorsel_url = ${gorsel_url},
        shopier_url = ${shopier_url},
        one_cikan = ${one_cikan},
        aktif = ${aktif}
    WHERE id = ${id}
    RETURNING id, isim, slug, kategori_id, fiyat::float AS fiyat, stok::int AS stok, sembol, aciklama, gorsel_url, shopier_url, one_cikan, aktif, olusturma_tarihi
  `;
  return rows[0] as unknown as Urun;
}

export async function silUrun(id: string): Promise<boolean> {
  const sql = getSql();
  if (!sql) {
    const liste = getMemoryUrunler();
    const index = liste.findIndex((u) => u.id === id);
    if (index === -1) return false;
    liste.splice(index, 1);
    return true;
  }
  const rows = await sql`DELETE FROM urunler WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

export async function ekleKategori(veri: Omit<Kategori, "id" | "slug"> & { slug?: string }): Promise<Kategori> {
  const slug = veri.slug?.trim() || slugify(veri.isim);
  const id = slug;
  const yeni: Kategori = {
    id,
    isim: veri.isim.trim(),
    slug,
    aciklama: veri.aciklama?.trim() || "",
    sira: Number(veri.sira) || 0,
  };

  const sql = getSql();
  if (!sql) {
    getMemoryKategoriler().push(yeni);
    return yeni;
  }

  const rows = await sql`
    INSERT INTO kategoriler (id, isim, slug, aciklama, sira)
    VALUES (${yeni.id}, ${yeni.isim}, ${yeni.slug}, ${yeni.aciklama}, ${yeni.sira})
    RETURNING id, isim, slug, aciklama, sira
  `;
  return rows[0] as unknown as Kategori;
}

export async function guncelleKategori(id: string, veri: Partial<Kategori>): Promise<Kategori | null> {
  const sql = getSql();
  if (!sql) {
    const liste = getMemoryKategoriler();
    const index = liste.findIndex((k) => k.id === id);
    if (index === -1) return null;
    liste[index] = { ...liste[index], ...veri, id };
    return liste[index];
  }

  const mevcutRows = await sql`SELECT * FROM kategoriler WHERE id = ${id} LIMIT 1`;
  if (mevcutRows.length === 0) return null;
  const m = mevcutRows[0];

  const isim = veri.isim?.trim() ?? String(m.isim);
  const aciklama = veri.aciklama?.trim() ?? String(m.aciklama ?? "");
  const sira = veri.sira !== undefined ? Number(veri.sira) : Number(m.sira);

  const rows = await sql`
    UPDATE kategoriler
    SET isim = ${isim}, aciklama = ${aciklama}, sira = ${sira}
    WHERE id = ${id}
    RETURNING id, isim, slug, aciklama, sira
  `;
  return rows[0] as unknown as Kategori;
}

export async function silKategori(id: string): Promise<boolean> {
  const sql = getSql();
  if (!sql) {
    const liste = getMemoryKategoriler();
    const index = liste.findIndex((k) => k.id === id);
    if (index === -1) return false;
    liste.splice(index, 1);
    return true;
  }
  const rows = await sql`DELETE FROM kategoriler WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

export async function sifirlaVeri(): Promise<void> {
  const sql = getSql();
  if (!sql) {
    globalForMemory.zyrenKategoriler = [...SEED_KATEGORILER];
    globalForMemory.zyrenUrunler = [...SEED_URUNLER];
    return;
  }

  await sql`DELETE FROM urunler`;
  await sql`DELETE FROM kategoriler`;

  for (const k of SEED_KATEGORILER) {
    await sql`
      INSERT INTO kategoriler (id, isim, slug, aciklama, sira)
      VALUES (${k.id}, ${k.isim}, ${k.slug}, ${k.aciklama}, ${k.sira})
    `;
  }
  for (const u of SEED_URUNLER) {
    await sql`
      INSERT INTO urunler (id, isim, slug, kategori_id, fiyat, stok, sembol, aciklama, gorsel_url, shopier_url, one_cikan, aktif)
      VALUES (${u.id}, ${u.isim}, ${u.slug}, ${u.kategori_id}, ${u.fiyat}, ${u.stok}, ${u.sembol}, ${u.aciklama}, ${u.gorsel_url}, ${u.shopier_url}, ${u.one_cikan}, ${u.aktif})
    `;
  }
}

export async function kaydetGoruntuleme(sayfaYolu: string, ziyaretciAnahtari?: string, referrer?: string): Promise<void> {
  const temizYol = (sayfaYolu || "/").slice(0, 200);
  const temizReferrer = referrer ? referrer.slice(0, 300) : null;
  const temizAnahtar = ziyaretciAnahtari ? ziyaretciAnahtari.slice(0, 120) : null;

  const sql = getSql();
  if (!sql) {
    getMemoryZiyaretler().push({
      sayfa_yolu: temizYol,
      olusturma_tarihi: new Date().toISOString(),
    });
    return;
  }

  await sql`
    INSERT INTO sayfa_goruntulemeleri (sayfa_yolu, ziyaretci_anahtari, referrer)
    VALUES (${temizYol}, ${temizAnahtar}, ${temizReferrer})
  `;
}

function buildSon7GunBos() {
  const gunler = [];
  const bugun = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(bugun);
    d.setDate(bugun.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const etiket = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
    gunler.push({ tarih: iso, etiket, sayi: 0 });
  }
  return gunler;
}

export async function getZiyaretIstatistikleri(): Promise<ZiyaretIstatistikleri> {
  const sonGunler = buildSon7GunBos();
  const sql = getSql();

  if (!sql) {
    const liste = getMemoryZiyaretler();
    const bugunIso = new Date().toISOString().slice(0, 10);
    let bugun = 0;
    let son7Gun = 0;

    for (const kayit of liste) {
      const gun = kayit.olusturma_tarihi.slice(0, 10);
      if (gun === bugunIso) bugun += 1;
      const eslesme = sonGunler.find((g) => g.tarih === gun);
      if (eslesme) {
        eslesme.sayi += 1;
        son7Gun += 1;
      }
    }

    return {
      bugun,
      son7Gun,
      toplam: liste.length,
      sonGunler,
      veritabaniBagli: false,
    };
  }

  const [ozetRows, gunlukRows] = await Promise.all([
    sql`
      SELECT
        COUNT(*) FILTER (WHERE olusturma_tarihi::date = CURRENT_DATE)::int AS bugun,
        COUNT(*) FILTER (WHERE olusturma_tarihi >= NOW() - INTERVAL '7 days')::int AS son7_gun,
        COUNT(*)::int AS toplam
      FROM sayfa_goruntulemeleri
    `,
    sql`
      SELECT
        TO_CHAR(olusturma_tarihi::date, 'YYYY-MM-DD') AS tarih,
        COUNT(*)::int AS sayi
      FROM sayfa_goruntulemeleri
      WHERE olusturma_tarihi >= CURRENT_DATE - INTERVAL '6 days'
      GROUP BY olusturma_tarihi::date
      ORDER BY tarih ASC
    `,
  ]);

  const ozet = ozetRows[0] ?? { bugun: 0, son7_gun: 0, toplam: 0 };
  for (const row of gunlukRows) {
    const eslesme = sonGunler.find((g) => g.tarih === String(row.tarih));
    if (eslesme) eslesme.sayi = Number(row.sayi) || 0;
  }

  return {
    bugun: Number(ozet.bugun) || 0,
    son7Gun: Number(ozet.son7_gun) || 0,
    toplam: Number(ozet.toplam) || 0,
    sonGunler,
    veritabaniBagli: true,
  };
}
