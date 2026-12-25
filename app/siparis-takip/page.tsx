"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, Check } from "lucide-react";
import { SwanLogo } from "@/components/SwanLogo";
import { SiteFooter } from "@/components/SiteFooter";

interface SorguSonucu {
  id: string;
  sehir: string;
  durum: string;
  toplam_tutar: number;
  hediye_paketi: boolean;
  kalemler: { isim: string; adet: number }[];
  olusturma_tarihi: string;
}

const ADIMLAR = ["Yeni", "Hazırlanıyor", "Kargoda", "Teslim Edildi"];

export default function SiparisTakipPage() {
  const [kod, setKod] = useState("");
  const [sonuc, setSonuc] = useState<SorguSonucu | null>(null);
  const [hata, setHata] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  async function sorgula(e: React.FormEvent) {
    e.preventDefault();
    setHata("");
    setSonuc(null);
    setYukleniyor(true);
    try {
      const res = await fetch(`/api/siparisler/sorgula?id=${encodeURIComponent(kod.trim())}`, {
        cache: "no-store",
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setHata(d.error || "Sipariş bulunamadı.");
        return;
      }
      setSonuc(d.siparis);
    } finally {
      setYukleniyor(false);
    }
  }

  const aktifAdim = sonuc ? ADIMLAR.indexOf(sonuc.durum) : -1;

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0A0A0A] flex flex-col">
      <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur border-b border-[#E5E3DC]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <SwanLogo className="h-10 w-10" />
            <span className="font-serif text-xl tracking-[0.14em] uppercase">Zyren Versé</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-[#6E6C67] hover:text-[#0A0A0A]">
            <ArrowLeft className="h-3.5 w-3.5" /> Ana Sayfa
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-5 py-16 md:py-24 space-y-10">
        <div className="space-y-3 text-center">
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#6E6C67]">Kargo & Durum</p>
          <h1 className="font-serif text-4xl md:text-5xl">Sipariş Takibi</h1>
          <p className="text-sm text-[#6E6C67]">
            Sipariş onayında verilen kod ile (örnek: <span className="font-mono text-[#0A0A0A]">ZV-2026-1234</span>) güncel durumunuzu sorgulayın.
          </p>
        </div>

        <form onSubmit={sorgula} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#6E6C67] absolute left-3.5 top-3.5" />
            <input
              required
              value={kod}
              onChange={(e) => setKod(e.target.value.toUpperCase())}
              placeholder="ZV-2026-XXXX"
              className="w-full bg-white border border-[#E5E3DC] pl-10 pr-4 py-3 text-sm font-mono uppercase focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <button
            type="submit"
            disabled={yukleniyor}
            className="bg-[#0A0A0A] text-white px-7 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#1E1E1E] transition disabled:opacity-50"
          >
            {yukleniyor ? "Aranıyor..." : "Sorgula"}
          </button>
        </form>

        {hata && (
          <div className="bg-white border border-red-200 text-red-700 p-4 text-sm text-center">
            {hata}
          </div>
        )}

        {sonuc && (
          <div className="bg-white border border-[#E5E3DC] p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DC] pb-4">
              <div>
                <p className="font-mono text-xs text-[#6E6C67]">{sonuc.id}</p>
                <p className="font-serif text-2xl mt-0.5">{sonuc.durum}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">₺{Number(sonuc.toplam_tutar).toLocaleString("tr-TR")}</p>
                <p className="text-xs text-[#6E6C67]">{sonuc.sehir}</p>
              </div>
            </div>

            {sonuc.durum === "İptal" ? (
              <p className="text-sm text-red-700">Bu sipariş iptal edilmiştir. Detay için @zyrenversetr üzerinden yazabilirsiniz.</p>
            ) : (
              <div className="grid grid-cols-4 gap-2 pt-2">
                {ADIMLAR.map((adim, idx) => {
                  const tamam = idx <= aktifAdim;
                  return (
                    <div key={adim} className="text-center space-y-2">
                      <div
                        className={`h-7 w-7 mx-auto rounded-full flex items-center justify-center border text-[11px] ${
                          tamam
                            ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                            : "bg-white border-[#E5E3DC] text-[#6E6C67]"
                        }`}
                      >
                        {tamam ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                      </div>
                      <p className={`text-[10px] tracking-[0.12em] uppercase ${tamam ? "text-[#0A0A0A] font-medium" : "text-[#6E6C67]"}`}>
                        {adim}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-[#E5E3DC] pt-4 text-xs text-[#6E6C67] space-y-1">
              <p className="uppercase tracking-[0.16em] text-[10px] mb-2">Parçalar</p>
              {sonuc.kalemler.map((k, i) => (
                <p key={i}>• {k.isim} × {k.adet}</p>
              ))}
              {sonuc.hediye_paketi && <p className="pt-2 text-[#0A0A0A]">Siyah-beyaz hediye paketi dahil</p>}
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
