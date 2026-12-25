"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus, Eye, TrendingUp, ShoppingCart, Package } from "lucide-react";
import { useStore } from "@/contexts/StoreContext";
import type { ZiyaretIstatistikleri } from "@/lib/types";

export default function AdminDashboardPage() {
  const { urunler, kategoriler, veritabaniBagli } = useStore();
  const [ziyaret, setZiyaret] = useState<ZiyaretIstatistikleri | null>(null);
  const [siparisSayisi, setSiparisSayisi] = useState(0);

  useEffect(() => {
    fetch("/api/goruntuleme", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setZiyaret(d);
      })
      .catch(() => {});

    fetch("/api/siparisler", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.siparisler) setSiparisSayisi(d.siparisler.length);
      })
      .catch(() => {});
  }, []);

  const ortalamaFiyat =
    urunler.length > 0
      ? Math.round(urunler.reduce((acc, u) => acc + Number(u.fiyat || 0), 0) / urunler.length)
      : 0;
  const maxGunluk = Math.max(1, ...(ziyaret?.sonGunler?.map((g) => g.sayi) ?? [1]));

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E3DC] pb-6">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-[#6E6C67]">Operasyon Paneli</p>
          <h1 className="font-serif text-4xl font-light tracking-tight mt-1">Genel Bakış</h1>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`text-[10px] tracking-[0.16em] uppercase px-3 py-1.5 border ${
              veritabaniBagli
                ? "bg-white text-emerald-800 border-emerald-200"
                : "bg-white text-amber-800 border-amber-200"
            }`}
          >
            {veritabaniBagli ? "Neon DB Aktif" : "Bellek İçi Mod"}
          </span>
          <Link
            href="/admin/urunler"
            className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white px-4 py-2 text-[11px] tracking-[0.16em] uppercase hover:bg-[#1E1E1E] transition"
          >
            <Plus className="h-3.5 w-3.5" /> Yeni Ürün
          </Link>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E5E3DC] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#E5E3DC]">
        <div className="p-6">
          <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#6E6C67]">
            <span>Bugün Ziyaret</span>
            <Eye className="h-3.5 w-3.5" />
          </div>
          <p className="font-serif text-4xl mt-3">{ziyaret?.bugun ?? 0}</p>
          <p className="text-[11px] text-[#6E6C67] mt-1">Son 7 gün: {ziyaret?.son7Gun ?? 0}</p>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#6E6C67]">
            <span>Siparişler</span>
            <ShoppingCart className="h-3.5 w-3.5" />
          </div>
          <p className="font-serif text-4xl mt-3">{siparisSayisi}</p>
          <Link href="/admin/siparisler" className="text-[11px] text-[#0A0A0A] hover:underline mt-1 inline-flex items-center gap-0.5">
            Siparişleri aç <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#6E6C67]">
            <span>Aktif Katalog</span>
            <Package className="h-3.5 w-3.5" />
          </div>
          <p className="font-serif text-4xl mt-3">{urunler.length}</p>
          <p className="text-[11px] text-[#6E6C67] mt-1">{kategoriler.length} kategori</p>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#6E6C67]">
            <span>Ortalama Fiyat</span>
            <TrendingUp className="h-3.5 w-3.5" />
          </div>
          <p className="font-serif text-4xl mt-3">₺{ortalamaFiyat.toLocaleString("tr-TR")}</p>
          <p className="text-[11px] text-[#6E6C67] mt-1">Toplam ziyaret: {ziyaret?.toplam ?? 0}</p>
        </div>
      </div>

      {/* Split Layout: Traffic Chart + Quick Operations */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-[#E5E3DC] p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#6E6C67]">Analitik</p>
              <h2 className="font-serif text-2xl mt-0.5">Son 7 Günlük Trafik</h2>
            </div>
            <span className="text-xs text-[#6E6C67]">Toplam {ziyaret?.son7Gun ?? 0}</span>
          </div>
          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-t border-[#E5E3DC]/70">
            {(ziyaret?.sonGunler ?? []).map((g) => {
              const yukseklik = Math.max(6, Math.round((g.sayi / maxGunluk) * 100));
              return (
                <div key={g.tarih} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] tabular-nums text-[#6E6C67]">{g.sayi}</span>
                  <div className="w-full max-w-[36px] bg-[#0A0A0A] transition-all" style={{ height: `${yukseklik}%` }} />
                  <span className="text-[10px] text-[#6E6C67] whitespace-nowrap">{g.etiket}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-4 bg-white border border-[#E5E3DC] p-6 flex flex-col justify-between gap-6">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#6E6C67]">Hızlı Erişim</p>
            <h2 className="font-serif text-2xl mt-0.5">Operasyon</h2>
            <div className="mt-5 divide-y divide-[#E5E3DC]/70 text-xs">
              <Link href="/admin/urunler" className="py-3 flex items-center justify-between hover:pl-1 transition-all">
                <span>Ürün & Fiyat Güncelle</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6C67]" />
              </Link>
              <Link href="/admin/siparisler" className="py-3 flex items-center justify-between hover:pl-1 transition-all">
                <span>Sipariş Durumlarını Yönet</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6C67]" />
              </Link>
              <Link href="/admin/kuponlar" className="py-3 flex items-center justify-between hover:pl-1 transition-all">
                <span>İndirim Kodu Oluştur</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6C67]" />
              </Link>
              <Link href="/admin/ayarlar" className="py-3 flex items-center justify-between hover:pl-1 transition-all">
                <span>Veritabanı & Sıfırlama</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6C67]" />
              </Link>
            </div>
          </div>
          <Link
            href="/"
            className="w-full text-center border border-[#0A0A0A] py-2.5 text-[11px] tracking-[0.18em] uppercase hover:bg-[#0A0A0A] hover:text-white transition"
          >
            3D Mağazayı Önizle
          </Link>
        </section>
      </div>

      {/* Latest Products Table */}
      <section className="bg-white border border-[#E5E3DC]">
        <div className="px-6 py-4 border-b border-[#E5E3DC] flex items-center justify-between">
          <h2 className="font-serif text-2xl">Son Ürünler</h2>
          <Link href="/admin/urunler" className="text-[11px] tracking-[0.14em] uppercase text-[#6E6C67] hover:text-[#0A0A0A]">
            Tüm Katalog →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] tracking-[0.18em] uppercase text-[#6E6C67] border-b border-[#E5E3DC]">
              <tr>
                <th className="py-3 px-6">Ürün</th>
                <th className="py-3 px-6">Kategori</th>
                <th className="py-3 px-6 text-right">Stok</th>
                <th className="py-3 px-6 text-right">Fiyat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E3DC]/60">
              {urunler.slice(0, 6).map((u) => (
                <tr key={u.id} className="hover:bg-[#FAFAF8]">
                  <td className="py-3.5 px-6 font-medium">{u.isim}</td>
                  <td className="py-3.5 px-6 text-xs text-[#6E6C67] uppercase tracking-wider">{u.kategori_id}</td>
                  <td className="py-3.5 px-6 text-right tabular-nums text-xs">{u.stok}</td>
                  <td className="py-3.5 px-6 text-right tabular-nums font-medium">₺{Number(u.fiyat).toLocaleString("tr-TR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
