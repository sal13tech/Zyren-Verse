"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Kupon } from "@/lib/types";

export default function AdminKuponlarPage() {
  const [kuponlar, setKuponlar] = useState<Kupon[]>([]);
  const [kod, setKod] = useState("");
  const [yuzde, setYuzde] = useState("10");
  const [aciklama, setAciklama] = useState("");

  async function yukle() {
    const res = await fetch("/api/kuponlar", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setKuponlar(d.kuponlar ?? []);
    }
  }

  useEffect(() => {
    yukle();
  }, []);

  async function ekle(e: React.FormEvent) {
    e.preventDefault();
    if (!kod.trim()) return;
    await fetch("/api/kuponlar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kod, yuzde: Number(yuzde), aciklama }),
    });
    setKod("");
    setAciklama("");
    await yukle();
  }

  async function sil(k: string) {
    if (!confirm(`${k} kuponu silinsin mi?`)) return;
    await fetch(`/api/kuponlar/${k}`, { method: "DELETE" });
    await yukle();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.22em] uppercase text-zyren-muted">Kampanyalar</p>
        <h1 className="font-serif text-4xl mt-1">İndirim Kuponları</h1>
      </div>

      <form onSubmit={ekle} className="bg-white border border-zyren-stone p-5 grid sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-3">
          <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Kupon Kodu</label>
          <input required value={kod} onChange={(e) => setKod(e.target.value.toUpperCase())} placeholder="Örn: ZYREN20" className="w-full border border-zyren-stone px-3 py-2 text-sm uppercase" />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">İndirim (%)</label>
          <input required type="number" min={1} max={90} value={yuzde} onChange={(e) => setYuzde(e.target.value)} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-5">
          <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Açıklama</label>
          <input value={aciklama} onChange={(e) => setAciklama(e.target.value)} placeholder="Kampanya açıklaması" className="w-full border border-zyren-stone px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="w-full inline-flex items-center justify-center gap-1.5 bg-zyren-black text-white py-2 text-xs uppercase tracking-wider">
            <Plus className="h-3.5 w-3.5" /> Ekle
          </button>
        </div>
      </form>

      <div className="bg-white border border-zyren-stone divide-y divide-zyren-stone/70">
        {kuponlar.map((k) => (
          <div key={k.kod} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-base font-medium">{k.kod} <span className="text-xs text-emerald-700 ml-2">%{k.yuzde} İndirim</span></p>
              <p className="text-xs text-zyren-muted">{k.aciklama || "Açıklama yok"}</p>
            </div>
            <button onClick={() => sil(k.kod)} className="p-2 text-red-600 hover:bg-red-50 rounded" aria-label="Sil">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
