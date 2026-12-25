"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/contexts/StoreContext";

export default function AdminKategorilerPage() {
  const { kategoriler, veriyiYenile } = useStore();
  const [isim, setIsim] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [sira, setSira] = useState("1");
  const [ekleniyor, setEkleniyor] = useState(false);

  async function ekle(e: React.FormEvent) {
    e.preventDefault();
    if (!isim.trim()) return;
    setEkleniyor(true);
    try {
      const res = await fetch("/api/kategoriler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isim, aciklama, sira: Number(sira) || 0 }),
      });
      if (res.ok) {
        setIsim("");
        setAciklama("");
        await veriyiYenile();
      } else {
        const d = await res.json().catch(() => ({}));
        alert(d.error || "Kategori eklenemedi.");
      }
    } finally {
      setEkleniyor(false);
    }
  }

  async function sil(id: string) {
    if (!confirm("Bu kategoriyi silmek istediğine emin misin?")) return;
    const res = await fetch(`/api/kategoriler/${id}`, { method: "DELETE" });
    if (res.ok) {
      await veriyiYenile();
    } else {
      const d = await res.json().catch(() => ({}));
      alert(d.error || "Kategori silinemedi.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.22em] uppercase text-zyren-muted">Mağaza Düzeni</p>
        <h1 className="font-serif text-4xl mt-1">Kategoriler</h1>
      </div>

      <form onSubmit={ekle} className="bg-white border border-zyren-stone p-5 grid sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-4">
          <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Kategori Adı</label>
          <input required value={isim} onChange={(e) => setIsim(e.target.value)} placeholder="Örn: Halhal" className="w-full border border-zyren-stone px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-5">
          <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Kısa Açıklama</label>
          <input value={aciklama} onChange={(e) => setAciklama(e.target.value)} placeholder="Opsiyonel açıklama" className="w-full border border-zyren-stone px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-1">
          <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Sıra</label>
          <input type="number" value={sira} onChange={(e) => setSira(e.target.value)} className="w-full border border-zyren-stone px-2 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={ekleniyor} className="w-full inline-flex items-center justify-center gap-1.5 bg-zyren-black text-white py-2 text-xs uppercase tracking-wider">
            <Plus className="h-3.5 w-3.5" /> Ekle
          </button>
        </div>
      </form>

      <div className="bg-white border border-zyren-stone divide-y divide-zyren-stone/70">
        {kategoriler.map((k) => (
          <div key={k.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-serif text-xl">{k.isim}</p>
              <p className="text-xs text-zyren-muted">{k.aciklama || "Açıklama yok"} · Sıra: {k.sira}</p>
            </div>
            <button onClick={() => sil(k.id)} className="p-2 text-red-600 hover:bg-red-50 rounded" aria-label="Sil">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
