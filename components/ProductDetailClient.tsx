"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, Instagram, ShoppingBag, ShieldCheck, Truck, Check, Star, MessageCircle } from "lucide-react";
import { buildWhatsappOrderMessage, buildWhatsappUrl } from "@/lib/whatsapp";
import { useStore } from "@/contexts/StoreContext";
import { SwanLogo } from "./SwanLogo";
import { SiteFooter } from "./SiteFooter";
import { ThreeProductViewer } from "./ThreeProductViewer";
import type { Kategori, Urun, UrunYorumu } from "@/lib/types";

export function ProductDetailClient({
  urun,
  kategori,
  benzerUrunler,
}: {
  urun: Urun;
  kategori?: Kategori;
  benzerUrunler: Urun[];
}) {
  const { favoriler, toggleFavori, sepeteEkle } = useStore();
  const [eklendi, setEklendi] = useState(false);
  const [mod3d, setMod3d] = useState(!urun.gorsel_url);
  const [yorumlar, setYorumlar] = useState<UrunYorumu[]>([]);
  const [yazarAdi, setYazarAdi] = useState("");
  const [puan, setPuan] = useState(5);
  const [yorumMetni, setYorumMetni] = useState("");
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const fav = favoriler.includes(urun.id);

  const yorumlariYukle = useCallback(async () => {
    const res = await fetch(`/api/yorumlar?urunId=${encodeURIComponent(urun.id)}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setYorumlar(d.yorumlar ?? []);
    }
  }, [urun.id]);

  useEffect(() => {
    yorumlariYukle();
  }, [yorumlariYukle]);

  function handleEkle() {
    sepeteEkle(urun.id, 1);
    setEklendi(true);
    setTimeout(() => setEklendi(false), 2000);
  }

  async function yorumGonder(e: React.FormEvent) {
    e.preventDefault();
    setGonderiliyor(true);
    try {
      const res = await fetch("/api/yorumlar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urunId: urun.id, yazarAdi, puan, yorum: yorumMetni }),
      });
      if (res.ok) {
        setYazarAdi("");
        setYorumMetni("");
        setPuan(5);
        await yorumlariYukle();
      }
    } finally {
      setGonderiliyor(false);
    }
  }

  const ortPuan =
    yorumlar.length > 0
      ? (yorumlar.reduce((sum, y) => sum + y.puan, 0) / yorumlar.length).toFixed(1)
      : null;

  return (
    <div className="min-h-screen bg-zyren-ivory text-zyren-black flex flex-col">
      <header className="sticky top-0 z-40 bg-[#FAFAF8]/92 backdrop-blur-md border-b border-[#E4E1D8]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <SwanLogo className="h-8 w-8" />
            <span className="font-serif text-xl tracking-[0.14em] uppercase">Zyren Versé</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-zyren-muted hover:text-zyren-black">
            <ArrowLeft className="h-3.5 w-3.5" /> Koleksiyon
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-12 md:py-16 space-y-16">
        <div className="grid md:grid-cols-2 gap-10 md:gap-14 items-start">
          <div className="space-y-3">
            <div className="aspect-[4/5] bg-[#F2F0EA] border border-[#E4E1D8] flex items-center justify-center overflow-hidden relative">
              {mod3d ? (
                <ThreeProductViewer kategoriId={urun.kategori_id} />
              ) : urun.gorsel_url ? (
                <img src={urun.gorsel_url} alt={urun.isim} className="w-full h-full object-cover" />
              ) : (
                <span className="text-8xl">{urun.sembol || "◈"}</span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMod3d(true)}
                className={`py-2 text-[11px] tracking-[0.18em] uppercase border transition ${mod3d ? "bg-zyren-black text-white border-zyren-black" : "bg-white text-zyren-muted border-zyren-stone hover:border-zyren-black"}`}
              >
                3D İnceleme
              </button>
              <button
                type="button"
                onClick={() => setMod3d(false)}
                className={`py-2 text-[11px] tracking-[0.18em] uppercase border transition ${!mod3d ? "bg-zyren-black text-white border-zyren-black" : "bg-white text-zyren-muted border-zyren-stone hover:border-zyren-black"}`}
              >
                Ürün Görseli
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.22em] uppercase text-zyren-muted">
                {kategori?.isim ?? urun.kategori_id}
              </p>
              <h1 className="font-serif text-4xl md:text-5xl mt-1">{urun.isim}</h1>
              {ortPuan && (
                <div className="flex items-center gap-1.5 mt-2 text-xs text-zyren-muted">
                  <Star className="h-3.5 w-3.5 fill-zyren-black text-zyren-black" />
                  <span>{ortPuan} / 5 ({yorumlar.length} değerlendirme)</span>
                </div>
              )}
              <p className="text-2xl font-medium mt-4">₺{Number(urun.fiyat).toLocaleString("tr-TR")}</p>
            </div>

            <p className="text-sm text-zyren-muted leading-relaxed">{urun.aciklama}</p>

            <div className="text-xs tracking-[0.16em] uppercase text-zyren-muted">
              Stok Durumu: {urun.stok > 0 ? `${urun.stok} Adet Mevcut` : "Tükendi"}
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={handleEkle}
                disabled={urun.stok <= 0}
                className="w-full inline-flex items-center justify-center gap-2 bg-zyren-black text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-zyren-charcoal transition disabled:opacity-40"
              >
                {eklendi ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {eklendi ? "Sepete Eklendi" : urun.stok > 0 ? "Sepete Ekle" : "Tükendi"}
              </button>

              {urun.shopier_url ? (
                <a
                  href={urun.shopier_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 border border-zyren-black py-3 text-xs tracking-[0.18em] uppercase hover:bg-zyren-black hover:text-white transition"
                >
                  Shopier&apos;den Hemen Al
                </a>
              ) : (
                <a
                  href="https://instagram.com/zyrenversetr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 border border-zyren-black py-3 text-xs tracking-[0.18em] uppercase hover:bg-zyren-black hover:text-white transition"
                >
                  <Instagram className="h-4 w-4" /> Instagram DM ile Sipariş
                </a>
              )}

              <button
                onClick={() => toggleFavori(urun.id)}
                className="w-full inline-flex items-center justify-center gap-2 border border-zyren-stone py-3 text-xs tracking-[0.18em] uppercase hover:border-zyren-black transition"
              >
                <Heart className={`h-4 w-4 ${fav ? "fill-zyren-black" : ""}`} />
                {fav ? "Favorilerden Çıkar" : "Favorilere Ekle"}
              </button>
            </div>

            <div className="border-t border-zyren-stone pt-6 space-y-3 text-xs text-zyren-muted">
              <p className="flex items-center gap-2"><Truck className="h-4 w-4" /> 81 ile özenli hediye paketlemesiyle gönderim</p>
              <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Parfüm ve kimyasal temasından uzak tutularak uzun ömürlü kullanım</p>
            </div>
          </div>
        </div>

        {/* Değerlendirmeler */}
        <section className="border-t border-zyren-stone pt-12 grid md:grid-cols-12 gap-10">
          <div className="md:col-span-7 space-y-4">
            <h2 className="font-serif text-3xl">Değerlendirmeler ({yorumlar.length})</h2>
            {yorumlar.length === 0 ? (
              <p className="text-sm text-zyren-muted">Bu ürün için henüz değerlendirme yapılmamış. İlk yorumu sen yazabilirsin.</p>
            ) : (
              yorumlar.map((y) => (
                <div key={y.id} className="bg-white border border-zyren-stone p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{y.yazar_adi}</span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: y.puan }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-zyren-black text-zyren-black" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-zyren-muted leading-relaxed">{y.yorum}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={yorumGonder} className="md:col-span-5 bg-white border border-zyren-stone p-6 space-y-4 h-fit">
            <h3 className="font-serif text-2xl">Değerlendirme Yaz</h3>
            <div>
              <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Adınız</label>
              <input required value={yazarAdi} onChange={(e) => setYazarAdi(e.target.value)} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Puan</label>
              <select value={puan} onChange={(e) => setPuan(Number(e.target.value))} className="w-full border border-zyren-stone px-3 py-2 text-sm bg-white">
                <option value={5}>5 Yıldız</option>
                <option value={4}>4 Yıldız</option>
                <option value={3}>3 Yıldız</option>
                <option value={2}>2 Yıldız</option>
                <option value={1}>1 Yıldız</option>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-zyren-muted block mb-1">Yorumunuz</label>
              <textarea required rows={3} value={yorumMetni} onChange={(e) => setYorumMetni(e.target.value)} className="w-full border border-zyren-stone px-3 py-2 text-sm" />
            </div>
            <button type="submit" disabled={gonderiliyor} className="w-full bg-zyren-black text-white py-3 text-xs tracking-[0.18em] uppercase">
              {gonderiliyor ? "Gönderiliyor..." : "Yorumu Gönder"}
            </button>
          </form>
        </section>

        {benzerUrunler.length > 0 && (
          <section className="space-y-6 border-t border-zyren-stone pt-12">
            <h2 className="font-serif text-3xl">Bunları da Beğenebilirsiniz</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {benzerUrunler.map((b) => (
                <Link key={b.id} href={`/urun/${b.slug}`} className="bg-white border border-zyren-stone hover:border-zyren-black transition p-4 flex flex-col gap-3">
                  <div className="aspect-square bg-[#F2F1EC] flex items-center justify-center text-5xl overflow-hidden">
                    {b.gorsel_url ? (
                      <img src={b.gorsel_url} alt={b.isim} className="w-full h-full object-cover" />
                    ) : (
                      b.sembol || "◈"
                    )}
                  </div>
                  <div>
                    <p className="font-serif text-xl">{b.isim}</p>
                    <p className="text-xs text-zyren-muted mt-1">₺{Number(b.fiyat).toLocaleString("tr-TR")}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
