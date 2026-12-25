"use client";

import React from "react";
import { SwanLogo } from "@/components/SwanLogo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0A0A0A] flex flex-col items-center justify-center p-6 text-center space-y-6">
      <SwanLogo className="h-12 w-12" />
      <div className="space-y-2">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#6E6C67]">Beklenmeyen Hata</p>
        <h1 className="font-serif text-4xl">Bir Şeyler Ters Gitti</h1>
        <p className="text-sm text-[#6E6C67]">Lütfen sayfayı yeniden yüklemeyi deneyin.</p>
      </div>
      <button
        onClick={() => reset()}
        className="bg-[#0A0A0A] text-white px-6 py-3 text-xs tracking-[0.2em] uppercase"
      >
        Tekrar Dene
      </button>
    </div>
  );
}
