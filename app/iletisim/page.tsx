"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Instagram } from "lucide-react";
import { SwanLogo } from "@/components/SwanLogo";
import { SiteFooter } from "@/components/SiteFooter";

const SSS = [
  {
    soru: "Sipariş nasıl verebilirim?",
    cevap: "Ürünleri sepete ekleyip sipariş özetini kopyalayarak Instagram (@zyrenversetr) DM üzerinden gönderebilir veya ürünlerdeki Shopier bağlantısını kullanabilirsiniz.",
  },
  {
    soru: "Kargo süresi ne kadar?",
    cevap: "Siparişleriniz genellikle 1-2 iş günü içinde hazırlanıp kargoya verilir ve Türkiye'nin 81 iline ulaştırılır.",
  },
  {
    soru: "Takıların bakımını nasıl yapmalıyım?",
    cevap: "Parlaklığını uzun süre koruması için parfüm, krem, su ve kimyasal maddelerle doğrudan temasından kaçınmanızı; kullanmadığınız zamanlarda kuru bir kutuda saklamanızı öneririz.",
  },
  {
    soru: "Hediye paketi yapıyor musunuz?",
    cevap: "Evet, tüm siparişlerimiz siyah-beyaz minimalist hediye sunumuyla gönderilir. Özel not eklemek isterseniz sipariş sırasında belirtmeniz yeterli.",
  },
];

export default function IletisimPage() {
  const [acikIndex, setAcikIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-zyren-ivory text-zyren-black flex flex-col">
      <header className="sticky top-0 z-40 bg-[#FAFAF8]/92 backdrop-blur-md border-b border-[#E4E1D8]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <SwanLogo className="h-10 w-10" />
            <span className="font-serif text-xl tracking-[0.14em] uppercase">Zyren Versé</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-zyren-muted hover:text-zyren-black">
            <ArrowLeft className="h-3.5 w-3.5" /> Ana Sayfa
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-16 md:py-24 space-y-12">
        <div className="space-y-4">
          <p className="text-[11px] tracking-[0.26em] uppercase text-zyren-muted">Bize Ulaşın</p>
          <h1 className="font-serif text-5xl">İletişim & SSS</h1>
          <p className="text-sm text-zyren-muted">
            Sipariş, ürün bilgisi veya hediye notu için Instagram üzerinden doğrudan yazabilirsiniz.
          </p>
          <a
            href="https://instagram.com/zyrenversetr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-zyren-black text-white px-6 py-3 text-xs tracking-[0.18em] uppercase"
          >
            <Instagram className="h-4 w-4" /> @zyrenversetr
          </a>
        </div>

        <section className="space-y-3">
          <h2 className="font-serif text-3xl mb-4">Sıkça Sorulan Sorular</h2>
          {SSS.map((item, idx) => {
            const acik = acikIndex === idx;
            return (
              <div key={item.soru} className="bg-white border border-zyren-stone">
                <button
                  onClick={() => setAcikIndex(acik ? null : idx)}
                  className="w-full p-5 flex items-center justify-between text-left gap-4"
                >
                  <span className="font-serif text-xl">{item.soru}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${acik ? "rotate-180" : ""}`} />
                </button>
                {acik && <p className="px-5 pb-5 text-sm text-zyren-muted leading-relaxed">{item.cevap}</p>}
              </div>
            );
          })}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
