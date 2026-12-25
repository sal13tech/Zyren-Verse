import Link from "next/link";
import { SwanLogo } from "@/components/SwanLogo";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0A0A0A] flex flex-col items-center justify-center p-6 text-center space-y-6">
      <SwanLogo className="h-14 w-14" />
      <div className="space-y-2">
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#6E6C67]">Hata 404</p>
        <h1 className="font-serif text-5xl">Sayfa Bulunamadı</h1>
        <p className="text-sm text-[#6E6C67] max-w-md">
          Aradığınız parça veya sayfa taşınmış olabilir. Koleksiyonumuza dönüp keşfetmeye devam edebilirsiniz.
        </p>
      </div>
      <Link
        href="/"
        className="bg-[#0A0A0A] text-white px-7 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#1E1E1E] transition"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
