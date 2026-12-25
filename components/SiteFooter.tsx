import Link from "next/link";
import { SwanLogo } from "./SwanLogo";

export function SiteFooter() {
  return (
    <footer className="bg-[#0A0A0A] text-white border-t border-white/10">
      <div className="max-w-6xl mx-auto px-5 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <SwanLogo className="h-11 w-11 transition-transform duration-500 group-hover:scale-105" inverted />
              <div className="leading-none">
                <span className="font-serif text-2xl tracking-[0.18em] uppercase block">Zyren Versé</span>
                <span className="text-[10px] tracking-[0.3em] text-white/50 uppercase mt-1 block">Takı · Aksesuar · Saat</span>
              </div>
            </Link>
            <p className="text-xs text-white/55 max-w-sm leading-relaxed">
              Her detayda zarafet, her tasarımda karakter. Siyah-beyaz monokrom estetikle hazırlanmış zamansız parçalar, özenli hediye paketlemesiyle kapınızda.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-[10px] tracking-[0.26em] uppercase text-white/40">Mağaza</p>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li><Link href="/" className="hover:text-white transition">Koleksiyon</Link></li>
              <li><Link href="/siparis-takip" className="hover:text-white transition">Sipariş Takip</Link></li>
              <li><Link href="/hakkimizda" className="hover:text-white transition">Marka Hikayesi</Link></li>
              <li><Link href="/iletisim" className="hover:text-white transition">İletişim &amp; SSS</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-[10px] tracking-[0.26em] uppercase text-white/40">İletişim &amp; Sipariş</p>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li>
                <a
                  href="https://wa.me/905052645542"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition inline-flex items-center gap-2"
                >
                  WhatsApp Sipariş Hattı — 0505 264 55 42
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/zyrenversetr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  Instagram — @zyrenversetr
                </a>
              </li>
              <li><Link href="/admin" className="text-white/45 hover:text-white transition">Yönetim Paneli</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] tracking-[0.2em] uppercase text-white/40">
          <span>© {new Date().getFullYear()} Zyren Versé. Tüm hakları saklıdır.</span>
          <span>Siyah · Beyaz · Zamansız</span>
        </div>
      </div>
    </footer>
  );
}
