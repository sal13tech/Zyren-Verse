"use client";

import React, { useState } from "react";
import { RotateCcw, Database, CheckCircle2, AlertCircle } from "lucide-react";
import { useStore } from "@/contexts/StoreContext";

export default function AdminAyarlarPage() {
  const { veritabaniBagli, veriyiYenile } = useStore();
  const [durum, setDurum] = useState("");

  async function sifirla() {
    if (!confirm("Tüm ürün ve kategoriler başlangıç (seed) verilerine sıfırlansın mı?")) return;
    setDurum("Sıfırlanıyor...");
    const res = await fetch("/api/sifirla", { method: "POST" });
    if (res.ok) {
      await veriyiYenile();
      setDurum("Başarıyla başlangıç verilerine sıfırlandı.");
    } else {
      setDurum("Sıfırlama sırasında hata oluştu.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.22em] uppercase text-zyren-muted">Sistem</p>
        <h1 className="font-serif text-4xl mt-1">Ayarlar</h1>
      </div>

      <div className="bg-white border border-zyren-stone p-6 space-y-3">
        <div className="flex items-center gap-2 font-medium text-sm">
          <Database className="h-4 w-4" /> Veritabanı Durumu
        </div>
        {veritabaniBagli ? (
          <p className="text-sm text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> Neon PostgreSQL bağlantısı aktif.
          </p>
        ) : (
          <div className="text-sm text-amber-800 space-y-2">
            <p className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> Örnek veri (bellek içi) modunda çalışıyor.
            </p>
            <p className="text-xs text-zyren-muted">
              Kalıcı kayıt için Vercel veya yerel <code className="bg-zyren-ivory px-1">.env.local</code> dosyasına{" "}
              <code className="bg-zyren-ivory px-1">DATABASE_URL</code> ekleyip <code className="bg-zyren-ivory px-1">sql/schema.sql</code> dosyasını Neon SQL Editor&apos;da çalıştır.
            </p>
          </div>
        )}
      </div>

      <div className="bg-white border border-zyren-stone p-6 space-y-3">
        <h2 className="font-serif text-2xl">Başlangıç Verilerine Sıfırla</h2>
        <p className="text-xs text-zyren-muted">
          Test amaçlı eklenen ürünleri temizler ve Odile Kolye, Kuğu Kolye, Luna Küpe gibi temel Zyren Versé kataloğunu geri yükler.
        </p>
        <button
          onClick={sifirla}
          className="inline-flex items-center gap-2 border border-red-300 text-red-700 px-4 py-2 text-xs uppercase tracking-wider hover:bg-red-50 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Kataloğu Sıfırla
        </button>
        {durum && <p className="text-xs text-zyren-muted">{durum}</p>}
      </div>
    </div>
  );
}
