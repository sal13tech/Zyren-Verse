import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SwanLogo } from "@/components/SwanLogo";
import { SiteFooter } from "@/components/SiteFooter";

export default function HakkimizdaPage() {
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

      <main className="flex-1 max-w-3xl mx-auto px-5 py-16 md:py-24 space-y-10">
        <div className="space-y-4">
          <p className="text-[11px] tracking-[0.26em] uppercase text-zyren-muted">Marka Hikayemiz</p>
          <h1 className="font-serif text-5xl md:text-6xl leading-tight">Kuğunun Zarafeti, Modern Minimalizm</h1>
        </div>

        <div className="space-y-5 text-sm md:text-base text-zyren-muted leading-relaxed">
          <p>
            Nisan 2026&apos;da başlayan yolculuğumuz, Ekim 2026&apos;da <strong className="text-zyren-black">Zyren Versé</strong> kimliğiyle
            yeniden doğdu. Siyah ve beyazın zamansız kontrastından ilham alan markamız, her kombinle uyum sağlayan
            yalın ama karakterli takı, aksesuar ve saat tasarımları sunar.
          </p>
          <p>
            İkonumuz olan kuğu motifi; dengeyi, sadakati ve sessiz gücü temsil eder. Koleksiyonumuzdaki her parça,
            ister günlük stilin sade bir tamamlayıcısı ister özel bir günün unutulmaz hediyesi olsun, uzun yıllar
            keyifle taşınması için özenle seçilir.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 pt-6 border-t border-zyren-stone">
          <div>
            <h2 className="font-serif text-2xl mb-2">Özenli Paketleme</h2>
            <p className="text-xs text-zyren-muted leading-relaxed">
              Tüm siparişleriniz markamızın siyah-beyaz estetiğini yansıtan hediye sunumuyla hazırlanır.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-2xl mb-2">Türkiye&apos;nin Her Yerine</h2>
            <p className="text-xs text-zyren-muted leading-relaxed">
              81 ile güvenli kargo ile gönderim yapılır; sorularınız için Instagram DM üzerinden her zaman ulaşabilirsiniz.
            </p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
