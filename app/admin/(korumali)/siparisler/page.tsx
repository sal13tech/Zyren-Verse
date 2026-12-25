"use client";

import React, { useEffect, useState } from "react";
import type { Siparis } from "@/lib/types";

const DURUMLAR = ["Yeni", "Hazırlanıyor", "Kargoda", "Teslim Edildi", "İptal"];

export default function AdminSiparislerPage() {
  const [siparisler, setSiparisler] = useState<Siparis[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  async function yukle() {
    setYukleniyor(true);
    try {
      const res = await fetch("/api/siparisler", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setSiparisler(d.siparisler ?? []);
      }
    } finally {
      setYukleniyor(false);
    }
  }

  useEffect(() => {
    yukle();
  }, []);

  async function durumDegistir(id: string, durum: string) {
    await fetch(`/api/siparisler/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ durum }),
    });
    await yukle();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.22em] uppercase text-zyren-muted">Sipariş Takibi</p>
        <h1 className="font-serif text-4xl mt-1">Siparişler</h1>
      </div>

      {yukleniyor ? (
        <div className="bg-white border border-zyren-stone p-8 text-sm text-zyren-muted">Yükleniyor...</div>
      ) : siparisler.length === 0 ? (
        <div className="bg-white border border-zyren-stone p-12 text-center text-sm text-zyren-muted">
          Henüz kayıtlı sipariş bulunmuyor.
        </div>
      ) : (
        <div className="space-y-4">
          {siparisler.map((s) => (
            <div key={s.id} className="bg-white border border-zyren-stone p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zyren-stone/70 pb-3">
                <div>
                  <p className="font-mono text-xs text-zyren-muted">{s.id}</p>
                  <p className="font-serif text-2xl">{s.musteri_adi}</p>
                  <p className="text-xs text-zyren-muted">{s.telefon} · {s.sehir}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-base">₺{Number(s.toplam_tutar).toLocaleString("tr-TR")}</span>
                  <select
                    value={s.durum}
                    onChange={(e) => durumDegistir(s.id, e.target.value)}
                    className="border border-zyren-stone px-3 py-1.5 text-xs bg-white"
                  >
                    {DURUMLAR.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <p className="text-xs text-zyren-muted">Adres: {s.adres}</p>
              <div className="text-xs space-y-1">
                {(s.kalemler_json || []).map((k, idx) => (
                  <p key={idx}>• {k.isim} × {k.adet} — ₺{(k.fiyat * k.adet).toLocaleString("tr-TR")}</p>
                ))}
              </div>
              {(s.hediye_paketi || s.hediye_notu || s.kupon_kodu) && (
                <div className="text-[11px] text-zyren-muted pt-2 border-t border-zyren-stone/60 flex flex-wrap gap-4">
                  {s.kupon_kodu && <span>Kupon: {s.kupon_kodu} (-₺{s.indirim_tutari})</span>}
                  {s.hediye_paketi && <span>Hediye Paketi: Evet</span>}
                  {s.hediye_notu && <span>Not: &ldquo;{s.hediye_notu}&rdquo;</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
