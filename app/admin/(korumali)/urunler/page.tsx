"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, Download, Upload } from "lucide-react";
import { useStore } from "@/contexts/StoreContext";
import type { Urun } from "@/lib/types";

interface FormState {
  isim: string;
  kategori_id: string;
  fiyat: string;
  stok: string;
  sembol: string;
  aciklama: string;
  gorsel_url: string;
  shopier_url: string;
  one_cikan: boolean;
  aktif: boolean;
}

const BOS_FORM: FormState = {
  isim: "",
  kategori_id: "kolyeler",
  fiyat: "0",
  stok: "10",
  sembol: "🦢",
  aciklama: "",
  gorsel_url: "",
  shopier_url: "",
  one_cikan: false,
  aktif: true,
};

export default function AdminUrunlerPage() {
  const { urunler, kategoriler, veriyiYenile } = useStore();
  const [arama, setArama] = useState("");
  const [filtreKategori, setFiltreKategori] = useState("tumu");
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenId, setDuzenlenenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(BOS_FORM);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [yukleniyorGorsel, setYukleniyorGorsel] = useState(false);
  const [gorselDurum, setGorselDurum] = useState<string>("");
  const [surukleniyor, setSurukleniyor] = useState(false);

  const filtrelenmis = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase("tr-TR");
    return urunler.filter((u) => {
      const katUygun = filtreKategori === "tumu" || u.kategori_id === filtreKategori;
      const aramaUygun =
        !q ||
        u.isim.toLocaleLowerCase("tr-TR").includes(q) ||
        u.aciklama.toLocaleLowerCase("tr-TR").includes(q);
      return katUygun && aramaUygun;
    });
  }, [urunler, arama, filtreKategori]);

  function yeniAc() {
    setDuzenlenenId(null);
    setForm({ ...BOS_FORM, kategori_id: kategoriler[0]?.id || "kolyeler" });
    setModalAcik(true);
  }

  function duzenleAc(u: Urun) {
    setDuzenlenenId(u.id);
    setForm({
      isim: u.isim,
      kategori_id: u.kategori_id,
      fiyat: String(u.fiyat),
      stok: String(u.stok),
      sembol: u.sembol || "◈",
      aciklama: u.aciklama || "",
      gorsel_url: u.gorsel_url || "",
      shopier_url: u.shopier_url || "",
      one_cikan: Boolean(u.one_cikan),
      aktif: u.aktif !== false,
    });
    setGorselDurum("");
    setModalAcik(true);
  }

  async function gorselDosyaIsle(file: File | undefined) {
    if (!file) return;
    setYukleniyorGorsel(true);
    setGorselDurum("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGorselDurum(data.error || "Görsel yüklenemedi.");
        return;
      }
      setForm((prev) => ({ ...prev, gorsel_url: data.url }));
      setGorselDurum(
        data.depolama === "vercel-blob"
          ? "Görsel Vercel Blob'a yüklendi."
          : "Görsel eklendi (Data URL — kalıcı CDN için BLOB_READ_WRITE_TOKEN tanımlayabilirsin)."
      );
    } finally {
      setYukleniyorGorsel(false);
    }
  }

  function gorselYukle(e: React.ChangeEvent<HTMLInputElement>) {
    void gorselDosyaIsle(e.target.files?.[0]);
    e.target.value = "";
  }

  function gorselBirak(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setSurukleniyor(false);
    void gorselDosyaIsle(e.dataTransfer.files?.[0]);
  }

  function csvIndir() {
    const baslik = ["ID", "Isim", "Slug", "Kategori", "Fiyat", "Stok", "OneCikan", "Aktif", "ShopierURL"];
    const satirlar = urunler.map((u) =>
      [u.id, `"${u.isim.replace(/"/g, '""')}"`, u.slug, u.kategori_id, u.fiyat, u.stok, u.one_cikan, u.aktif, u.shopier_url || ""].join(",")
    );
    const csv = [baslik.join(","), ...satirlar].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "zyren-verse-urunler.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function kaydet(e: React.FormEvent) {
    e.preventDefault();
    setKaydediliyor(true);
    try {
      const payload = {
        ...form,
        fiyat: Number(form.fiyat) || 0,
        stok: Number(form.stok) || 0,
        gorsel_url: form.gorsel_url || null,
        shopier_url: form.shopier_url || null,
      };
      const url = duzenlenenId ? `/api/urunler/${duzenlenenId}` : "/api/urunler";
      const method = duzenlenenId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        alert(d.error || "İşlem başarısız oldu.");
        return;
      }
      setModalAcik(false);
      await veriyiYenile();
    } finally {
      setKaydediliyor(false);
    }
  }

  async function sil(id: string) {
    if (!confirm("Bu ürünü silmek istediğine emin misin?")) return;
    const res = await fetch(`/api/urunler/${id}`, { method: "DELETE" });
    if (res.ok) {
      await veriyiYenile();
    } else {
      alert("Ürün silinemedi.");
    }
  }

  const katAdi = (id: string) => kategoriler.find((k) => k.id === id)?.isim ?? id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] uppercase text-zyren-muted">Katalog Yönetimi</p>
          <h1 className="font-serif text-4xl mt-1">Ürünler</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={csvIndir}
            className="inline-flex items-center gap-2 border border-zyren-stone bg-white px-4 py-2.5 text-xs tracking-[0.14em] uppercase hover:border-zyren-black transition"
          >
            <Download className="h-3.5 w-3.5" /> CSV Yedek
          </button>
          <button
            onClick={yeniAc}
            className="inline-flex items-center gap-2 bg-zyren-black text-white px-5 py-2.5 text-xs tracking-[0.18em] uppercase"
          >
            <Plus className="h-4 w-4" /> Yeni Ürün
          </button>
        </div>
      </div>

      <div className="bg-white border border-zyren-stone p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-zyren-muted absolute left-3 top-3" />
          <input
            type="text"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="Ürün adı veya açıklama ara..."
            className="w-full border border-zyren-stone pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-zyren-black"
          />
        </div>
        <select
          value={filtreKategori}
          onChange={(e) => setFiltreKategori(e.target.value)}
          className="border border-zyren-stone px-3 py-2 text-sm bg-white focus:outline-none focus:border-zyren-black"
        >
          <option value="tumu">Tüm Kategoriler</option>
          {kategoriler.map((k) => (
            <option key={k.id} value={k.id}>
              {k.isim}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-zyren-stone overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-zyren-stone text-[11px] uppercase tracking-[0.16em] text-zyren-muted">
            <tr>
              <th className="py-3 px-4">Ürün</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Fiyat</th>
              <th className="py-3 px-4">Stok</th>
              <th className="py-3 px-4">Durum</th>
              <th className="py-3 px-4 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zyren-stone/60">
            {filtrelenmis.map((u) => (
              <tr key={u.id} className="hover:bg-zyren-ivory/60">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <span className="h-9 w-9 bg-zyren-ivory flex items-center justify-center text-base overflow-hidden">
                      {u.gorsel_url ? <img src={u.gorsel_url} alt={u.isim} className="w-full h-full object-cover" /> : u.sembol}
                    </span>
                    <div>
                      <p className="font-medium">{u.isim}</p>
                      {u.one_cikan && <span className="text-[10px] uppercase tracking-wider text-zyren-muted">Öne Çıkan</span>}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-zyren-muted">{katAdi(u.kategori_id)}</td>
                <td className="py-3 px-4 font-medium">₺{Number(u.fiyat).toLocaleString("tr-TR")}</td>
                <td className="py-3 px-4">{u.stok}</td>
                <td className="py-3 px-4">
                  <span className={`text-[10px] uppercase px-2 py-0.5 border ${u.aktif ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-zinc-200 bg-zinc-100 text-zinc-600"}`}>
                    {u.aktif ? "Yayında" : "Gizli"}
                  </span>
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button onClick={() => duzenleAc(u)} className="p-1.5 hover:bg-zyren-stone/70 rounded mr-1" aria-label="Düzenle">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => sil(u.id)} className="p-1.5 hover:bg-red-50 text-red-600 rounded" aria-label="Sil">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAcik && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModalAcik(false)}>
          <div className="bg-white max-w-lg w-full p-6 border border-zyren-stone max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center pb-4 border-b border-zyren-stone mb-4">
              <h2 className="font-serif text-2xl">{duzenlenenId ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}</h2>
              <button onClick={() => setModalAcik(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={kaydet} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Ürün Adı</label>
                  <input required value={form.isim} onChange={(e) => setForm({ ...form, isim: e.target.value })} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Kategori</label>
                  <select value={form.kategori_id} onChange={(e) => setForm({ ...form, kategori_id: e.target.value })} className="w-full border border-zyren-stone px-3 py-2 text-sm bg-white">
                    {kategoriler.map((k) => <option key={k.id} value={k.id}>{k.isim}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Sembol (Emoji)</label>
                  <input value={form.sembol} onChange={(e) => setForm({ ...form, sembol: e.target.value })} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Fiyat (₺)</label>
                  <input type="number" step="0.01" value={form.fiyat} onChange={(e) => setForm({ ...form, fiyat: e.target.value })} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Stok</label>
                  <input type="number" value={form.stok} onChange={(e) => setForm({ ...form, stok: e.target.value })} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Açıklama</label>
                  <textarea rows={3} value={form.aciklama} onChange={(e) => setForm({ ...form, aciklama: e.target.value })} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2 space-y-2.5">
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block">
                    Ürün Görseli (Sürükle-Bırak, Dosya Seç veya URL)
                  </label>

                  <label
                    onDragOver={(e) => { e.preventDefault(); setSurukleniyor(true); }}
                    onDragLeave={() => setSurukleniyor(false)}
                    onDrop={gorselBirak}
                    className={`flex items-center gap-4 border border-dashed p-3 cursor-pointer transition ${
                      surukleniyor
                        ? "border-zyren-black bg-zyren-ivory"
                        : "border-zyren-stone hover:border-zyren-black bg-white"
                    }`}
                  >
                    <div className="h-16 w-16 bg-[#F2F0EA] border border-zyren-stone shrink-0 flex items-center justify-center overflow-hidden">
                      {form.gorsel_url ? (
                        <img src={form.gorsel_url} alt="Önizleme" className="w-full h-full object-cover" />
                      ) : (
                        <Upload className="h-5 w-5 text-zyren-muted" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 text-xs">
                      <p className="font-medium text-zyren-black">
                        {yukleniyorGorsel ? "Yükleniyor..." : "Fotoğraf yüklemek için tıkla veya sürükleyip bırak"}
                      </p>
                      <p className="text-zyren-muted mt-0.5">JPG, PNG veya WEBP (Vercel Blob ile 5 MB, otomatik modda 2 MB)</p>
                    </div>
                    <input type="file" accept="image/*" onChange={gorselYukle} className="hidden" />
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.gorsel_url}
                      onChange={(e) => { setForm({ ...form, gorsel_url: e.target.value }); setGorselDurum(""); }}
                      placeholder="/urunler/... veya https://..."
                      className="flex-1 border border-zyren-stone px-3 py-2 text-xs"
                    />
                    {form.gorsel_url && (
                      <button
                        type="button"
                        onClick={() => { setForm({ ...form, gorsel_url: "" }); setGorselDurum(""); }}
                        className="px-3 py-2 border border-zyren-stone text-[11px] uppercase hover:border-red-500 hover:text-red-600 transition whitespace-nowrap"
                      >
                        Kaldır
                      </button>
                    )}
                  </div>

                  {gorselDurum && (
                    <p className="text-[11px] text-zyren-muted">{gorselDurum}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Shopier Ürün Linki (Opsiyonel)</label>
                  <input type="url" value={form.shopier_url} onChange={(e) => setForm({ ...form, shopier_url: e.target.value })} placeholder="https://shopier.com/..." className="w-full border border-zyren-stone px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex gap-6 pt-1 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.one_cikan} onChange={(e) => setForm({ ...form, one_cikan: e.target.checked })} />
                  Öne Çıkan
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.aktif} onChange={(e) => setForm({ ...form, aktif: e.target.checked })} />
                  Mağazada Yayında
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-zyren-stone">
                <button type="button" onClick={() => setModalAcik(false)} className="px-4 py-2 text-xs uppercase tracking-wider border border-zyren-stone">İptal</button>
                <button type="submit" disabled={kaydediliyor} className="px-5 py-2 text-xs uppercase tracking-wider bg-zyren-black text-white">
                  {kaydediliyor ? "Kaydediliyor..." : "Kaydet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
