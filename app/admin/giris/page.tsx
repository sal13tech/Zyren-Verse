"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SwanLogo } from "@/components/SwanLogo";
import { Lock } from "lucide-react";

export default function AdminGirisPage() {
  const router = useRouter();
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHata("");
    setYukleniyor(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sifre }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setHata(data.error || "Şifre hatalı.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setHata("Bağlantı hatası oluştu.");
    } finally {
      setYukleniyor(false);
    }
  }

  return (
    <div className="min-h-screen bg-zyren-black text-white flex items-center justify-center p-5">
      <div className="w-full max-w-sm border border-white/15 bg-zyren-charcoal p-8 space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <SwanLogo className="h-14 w-14" inverted />
          <div>
            <h1 className="font-serif text-3xl tracking-[0.12em] uppercase">Zyren Versé</h1>
            <p className="text-[11px] tracking-[0.22em] uppercase text-white/60 mt-1">Yönetim Paneli Girişi</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] tracking-[0.16em] uppercase text-white/70 mb-2">
              Yönetici Şifresi
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-white/40 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zyren-black border border-white/20 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-white"
              />
            </div>
          </div>

          {hata && <p className="text-xs text-red-400">{hata}</p>}

          <button
            type="submit"
            disabled={yukleniyor}
            className="w-full bg-white text-zyren-black py-3 text-xs tracking-[0.2em] uppercase font-medium hover:bg-zyren-ivory transition disabled:opacity-50"
          >
            {yukleniyor ? "Giriş Yapılıyor..." : "Giriş Yap"}
          </button>
        </form>

        <div className="text-center">
          <Link href="/" className="text-xs text-white/50 hover:text-white transition">
            ← Mağazaya Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
