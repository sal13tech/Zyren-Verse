"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Instagram,
  Search,
  ShoppingBag,
  X,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  Plus,
  Minus,
  Copy,
  Check,
  Gift,
  Tag,
  Menu,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { useStore } from "@/contexts/StoreContext";
import { SwanLogo } from "./SwanLogo";
import { SiteFooter } from "./SiteFooter";
import { ThreeHeroScene } from "./ThreeHeroScene";
import { buildWhatsappOrderMessage, buildWhatsappUrl, getWhatsappNumber } from "@/lib/whatsapp";

const UCRETSIZ_KARGO_LIMITI = 1500;
type SiralamaTipi = "one-cikan" | "fiyat-artan" | "fiyat-azalan" | "isim";

export function Storefront() {
  const {
    kategoriler,
    urunler,
    yukleniyor,
    favoriler,
    toggleFavori,
    sepet,
    sepetToplamAdet,
    sepetToplamTutar,
    sepeteEkle,
    sepetAdetGuncelle,
    sepettenCikar,
    sepetiTemizle,
  } = useStore();

  const [seciliKategori, setSeciliKategori] = useState<string>("tumu");
  const [arama, setArama] = useState<string>("");
  const [sadeceStokta, setSadeceStokta] = useState(false);
  const [siralama, setSiralama] = useState<SiralamaTipi>("one-cikan");
  const [aramaAcik, setAramaAcik] = useState(false);
  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);
  const [favoriAcik, setFavoriAcik] = useState(false);
  const [sepetAcik, setSepetAcik] = useState(false);
  const [kopyalandi, setKopyalandi] = useState(false);
  const [eklenenBildirim, setEklenenBildirim] = useState<string | null>(null);

  // v3: Kupon & Hediye Paketi
  const [kuponInput, setKuponInput] = useState("");
  const [aktifKupon, setAktifKupon] = useState<{ kod: string; yuzde: number } | null>(null);
  const [kuponMesaj, setKuponMesaj] = useState("");
  const [hediyePaketi, setHediyePaketi] = useState(false);
  const [hediyeNotu, setHediyeNotu] = useState("");

  // v3: Sipariş Formu
  const [siparisAdimi, setSiparisAdimi] = useState(false);
  const [musteriAdi, setMusteriAdi] = useState("");
  const [telefon, setTelefon] = useState("");
  const [sehir, setSehir] = useState("");
  const [adres, setAdres] = useState("");
  const [onaylananKod, setOnaylananKod] = useState<string | null>(null);
  const [siparisYukleniyor, setSiparisYukleniyor] = useState(false);
  const [whatsappMesaj, setWhatsappMesaj] = useState("");
  const [whatsappKopyalandi, setWhatsappKopyalandi] = useState(false);
  const whatsappNumaraTanimli = Boolean(getWhatsappNumber());

  // v3: E-Bülten
  const [bultenMail, setBultenMail] = useState("");
  const [bultenDurum, setBultenDurum] = useState("");

  useEffect(() => {
    const sessionKey = "zyren_ziyaret_kaydedildi";
    try {
      if (sessionStorage.getItem(sessionKey)) return;
      sessionStorage.setItem(sessionKey, "1");
    } catch {}

    let ziyaretciAnahtari = "anonim";
    try {
      const mevcut = localStorage.getItem("zyren_ziyaretci_id");
      if (mevcut) {
        ziyaretciAnahtari = mevcut;
      } else {
        ziyaretciAnahtari = `zv_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("zyren_ziyaretci_id", ziyaretciAnahtari);
      }
    } catch {}

    fetch("/api/goruntuleme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sayfaYolu: window.location.pathname || "/",
        ziyaretciAnahtari,
        referrer: document.referrer || "",
      }),
    }).catch(() => {});
  }, []);

  const aktifUrunler = useMemo(() => urunler.filter((u) => u.aktif !== false), [urunler]);

  const filtrelenmisUrunler = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase("tr-TR");
    const liste = aktifUrunler.filter((u) => {
      const katUygun = seciliKategori === "tumu" || u.kategori_id === seciliKategori;
      const stokUygun = !sadeceStokta || u.stok > 0;
      const aramaUygun =
        !q ||
        u.isim.toLocaleLowerCase("tr-TR").includes(q) ||
        u.aciklama.toLocaleLowerCase("tr-TR").includes(q);
      return katUygun && stokUygun && aramaUygun;
    });

    return [...liste].sort((a, b) => {
      if (siralama === "fiyat-artan") return Number(a.fiyat) - Number(b.fiyat);
      if (siralama === "fiyat-azalan") return Number(b.fiyat) - Number(a.fiyat);
      if (siralama === "isim") return a.isim.localeCompare(b.isim, "tr");
      return Number(b.one_cikan) - Number(a.one_cikan);
    });
  }, [aktifUrunler, seciliKategori, sadeceStokta, arama, siralama]);

  const favoriUrunler = useMemo(
    () => aktifUrunler.filter((u) => favoriler.includes(u.id)),
    [aktifUrunler, favoriler]
  );

  const kategoriAdi = (id: string) => kategoriler.find((k) => k.id === id)?.isim ?? id;

  const indirimTutari = aktifKupon ? Math.round((sepetToplamTutar * aktifKupon.yuzde) / 100) : 0;
  const genelToplam = Math.max(0, sepetToplamTutar - indirimTutari);
  const kargoYuzde = Math.min(100, Math.round((genelToplam / UCRETSIZ_KARGO_LIMITI) * 100));
  const kalanTutar = Math.max(0, UCRETSIZ_KARGO_LIMITI - genelToplam);

  function hizliEkle(urunId: string, urunAdi: string) {
    sepeteEkle(urunId, 1);
    setEklenenBildirim(`${urunAdi} sepete eklendi`);
    setTimeout(() => setEklenenBildirim(null), 2200);
  }

  async function kuponUygula() {
    setKuponMesaj("");
    const res = await fetch("/api/kuponlar/dogrula", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kod: kuponInput }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAktifKupon(null);
      setKuponMesaj(d.error || "Geçersiz kupon.");
      return;
    }
    setAktifKupon({ kod: d.kupon.kod, yuzde: d.kupon.yuzde });
    setKuponMesaj(`${d.kupon.kod} uygulandı (%${d.kupon.yuzde} indirim)!`);
  }

  function siparisMetniOlustur(): string {
    const satirlar = sepet
      .map((item) => {
        const u = urunler.find((x) => x.id === item.urunId);
        if (!u) return null;
        return `- ${u.isim} x${item.adet} (₺${(Number(u.fiyat) * item.adet).toLocaleString("tr-TR")})`;
      })
      .filter(Boolean);
    const ekstra = [
      aktifKupon ? `Kupon: ${aktifKupon.kod} (-₺${indirimTutari.toLocaleString("tr-TR")})` : null,
      hediyePaketi ? "Siyah-beyaz hediye paketi istiyorum." : null,
      hediyeNotu.trim() ? `Hediye Notu: ${hediyeNotu.trim()}` : null,
    ].filter(Boolean);
    return `Merhaba Zyren Versé, sipariş vermek istiyorum:\n${satirlar.join("\n")}${
      ekstra.length ? "\n" + ekstra.join("\n") : ""
    }\nToplam: ₺${genelToplam.toLocaleString("tr-TR")}`;
  }

  async function whatsappMesajiKopyala() {
    try {
      await navigator.clipboard.writeText(whatsappMesaj);
      setWhatsappKopyalandi(true);
      setTimeout(() => setWhatsappKopyalandi(false), 2500);
    } catch {}
  }

  function sepetWhatsappUrl(): string {
    const waKalemler = sepet
      .map((item) => {
        const u = urunler.find((x) => x.id === item.urunId);
        if (!u) return null;
        return { isim: u.isim, adet: item.adet, fiyat: Number(u.fiyat) };
      })
      .filter((k): k is { isim: string; adet: number; fiyat: number } => Boolean(k));
    return buildWhatsappUrl(
      buildWhatsappOrderMessage({
        kalemler: waKalemler,
        araToplam: sepetToplamTutar,
        kuponKodu: aktifKupon?.kod ?? null,
        indirimTutari,
        genelToplam,
        hediyePaketi,
        hediyeNotu,
        ucretsizKargo: kalanTutar === 0,
      })
    );
  }

  async function siparisiKopyala() {
    try {
      await navigator.clipboard.writeText(siparisMetniOlustur());
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 2500);
    } catch {}
  }

  async function siparisiKaydet(e: React.FormEvent) {
    e.preventDefault();
    setSiparisYukleniyor(true);
    try {
      const kalemler = sepet
        .map((item) => {
          const u = urunler.find((x) => x.id === item.urunId);
          if (!u) return null;
          return { urunId: u.id, isim: u.isim, adet: item.adet, fiyat: Number(u.fiyat) };
        })
        .filter(Boolean);

      const res = await fetch("/api/siparisler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          musteri_adi: musteriAdi,
          telefon,
          sehir,
          adres,
          hediye_paketi: hediyePaketi,
          hediye_notu: hediyeNotu,
          kupon_kodu: aktifKupon?.kod ?? null,
          indirim_tutari: indirimTutari,
          toplam_tutar: genelToplam,
          kalemler_json: kalemler,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        const waKalemler = kalemler.filter(
          (k): k is { urunId: string; isim: string; adet: number; fiyat: number } => Boolean(k)
        );
        const hazirMesaj = buildWhatsappOrderMessage({
          siparisKodu: d.siparis.id,
          kalemler: waKalemler,
          araToplam: sepetToplamTutar,
          kuponKodu: aktifKupon?.kod ?? null,
          indirimTutari,
          genelToplam,
          hediyePaketi,
          hediyeNotu,
          musteriAdi,
          telefon,
          sehir,
          adres,
          ucretsizKargo: kalanTutar === 0,
        });
        setWhatsappMesaj(hazirMesaj);
        setOnaylananKod(d.siparis.id);
        sepetiTemizle();
        setSiparisAdimi(false);
        setAktifKupon(null);
        setKuponInput("");
        setHediyeNotu("");
      } else {
        alert(d.error || "Sipariş oluşturulamadı.");
      }
    } finally {
      setSiparisYukleniyor(false);
    }
  }

  async function bultenKayit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/bulten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eposta: bultenMail }),
    });
    if (res.ok) {
      setBultenDurum("Teşekkürler! Yeni koleksiyonlarda ilk sen haberdar olacaksın.");
      setBultenMail("");
    } else {
      setBultenDurum("Lütfen geçerli bir e-posta adresi gir.");
    }
  }

  return (
    <div className="min-h-screen bg-zyren-ivory text-zyren-black">
      <div className="bg-[#0A0A0A] text-white/90 text-[10px] tracking-[0.28em] uppercase text-center py-2.5 px-4">
        81 İle Gönderim <span className="mx-2 text-white/30">|</span> ZYREN10 ile %10 İndirim <span className="mx-2 text-white/30">|</span> ₺{UCRETSIZ_KARGO_LIMITI.toLocaleString("tr-TR")} Üzeri Ücretsiz Kargo
      </div>

      <header className="sticky top-0 z-40 bg-[#FAFAF8]/92 backdrop-blur-md border-b border-[#E4E1D8]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3.5 group">
            <SwanLogo className="h-10 w-10 transition-transform duration-500 group-hover:scale-105" />
            <div className="leading-none">
              <span className="font-serif text-[22px] tracking-[0.2em] uppercase block text-[#0A0A0A]">Zyren Versé</span>
              <span className="text-[9px] tracking-[0.32em] text-[#66645E] uppercase mt-0.5 block">Fine Jewelry &amp; Atelier</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[11px] tracking-[0.22em] uppercase text-[#66645E]">
            <a href="#koleksiyon" className="editorial-link hover:text-[#0A0A0A] transition">Koleksiyon</a>
            <Link href="/siparis-takip" className="editorial-link hover:text-[#0A0A0A] transition">Sipariş Takip</Link>
            <Link href="/hakkimizda" className="editorial-link hover:text-[#0A0A0A] transition">Hakkımızda</Link>
            <Link href="/iletisim" className="editorial-link hover:text-[#0A0A0A] transition">İletişim</Link>
            <Link href="/admin" className="editorial-link hover:text-[#0A0A0A] transition">Yönetim</Link>
          </nav>

          <div className="flex items-center gap-1.5">
            <button onClick={() => setMobilMenuAcik((v) => !v)} aria-label="Menü" className="md:hidden p-2 rounded-full hover:bg-zyren-stone/70 transition"><Menu className="h-4 w-4" /></button>
            <button onClick={() => setAramaAcik((v) => !v)} aria-label="Ürün ara" className="p-2 rounded-full hover:bg-zyren-stone/70 transition">
              <Search className="h-4 w-4" />
            </button>
            <button onClick={() => setFavoriAcik(true)} aria-label="Favoriler" className="relative p-2 rounded-full hover:bg-zyren-stone/70 transition">
              <Heart className="h-4 w-4" />
              {favoriler.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-zyren-black text-white text-[10px] flex items-center justify-center">
                  {favoriler.length}
                </span>
              )}
            </button>
            <button onClick={() => { setOnaylananKod(null); setSepetAcik(true); }} aria-label="Sepet" className="relative p-2 rounded-full hover:bg-zyren-stone/70 transition">
              <ShoppingBag className="h-4 w-4" />
              {sepetToplamAdet > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-zyren-black text-white text-[10px] flex items-center justify-center">
                  {sepetToplamAdet}
                </span>
              )}
            </button>
          </div>
        </div>

        {mobilMenuAcik && (
          <nav className="md:hidden border-t border-zyren-stone bg-white px-5 py-4 flex flex-col gap-3 text-xs tracking-[0.18em] uppercase">
            <a href="#koleksiyon" onClick={() => setMobilMenuAcik(false)}>Koleksiyon</a>
            <Link href="/siparis-takip" onClick={() => setMobilMenuAcik(false)}>Sipariş Takip</Link>
            <Link href="/hakkimizda" onClick={() => setMobilMenuAcik(false)}>Hakkımızda</Link>
            <Link href="/iletisim" onClick={() => setMobilMenuAcik(false)}>İletişim & SSS</Link>
            <Link href="/admin" onClick={() => setMobilMenuAcik(false)}>Yönetim Paneli</Link>
          </nav>
        )}

        {aramaAcik && (
          <div className="border-t border-zyren-stone bg-white/95 px-5 py-3">
            <div className="max-w-6xl mx-auto flex items-center gap-3">
              <Search className="h-4 w-4 text-zyren-muted" />
              <input
                autoFocus
                type="text"
                value={arama}
                onChange={(e) => setArama(e.target.value)}
                placeholder="Kolye, küpe, bileklik veya ürün adı ara..."
                className="w-full bg-transparent text-sm focus:outline-none"
              />
              {arama && <button onClick={() => setArama("")} className="text-xs text-zyren-muted">Temizle</button>}
            </div>
          </div>
        )}
      </header>

      {eklenenBildirim && (
        <div className="fixed bottom-5 right-5 z-50 bg-zyren-black text-white px-5 py-3 text-xs tracking-[0.12em] uppercase shadow-xl flex items-center gap-2">
          <Check className="h-4 w-4" /> {eklenenBildirim}
        </div>
      )}

      {/* Hero — Editorial Luxury Canvas */}
      <section className="relative overflow-hidden bg-[#FAFAF8] hero-grain border-b border-[#E4E1D8]">
        {/* Subtle oversized swan emblem watermark */}
        <img
          src="/zyren-swan-mark.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-24 -top-16 w-[520px] md:w-[680px] opacity-[0.035] object-contain"
        />

        <div className="relative max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-24 grid md:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="md:col-span-7 space-y-7">
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-[#0A0A0A]" />
              <span className="text-[10px] tracking-[0.34em] uppercase text-[#66645E]">
                Atelier Collection · 2026
              </span>
            </div>

            <h1 className="font-serif text-[3.1rem] sm:text-6xl lg:text-[4.9rem] leading-[0.98] tracking-[-0.015em] text-[#0A0A0A]">
              Zarafetin Yeni <br />
              <span className="italic font-light">Yorumu.</span>
            </h1>

            <p className="text-sm md:text-[15px] text-[#66645E] max-w-lg leading-[1.75]">
              Kuğu formundan ilham alan monokrom çizgilerle kolye, küpe, bileklik, yüzük ve saat seçkisi. Abartıdan uzak, karakteri güçlü parçalarla her güne zamansız bir ışıltı katın.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#koleksiyon"
                className="inline-flex items-center gap-3 bg-[#0A0A0A] text-white px-8 py-4 text-[11px] tracking-[0.24em] uppercase hover:bg-[#232323] transition"
              >
                Koleksiyonu Keşfet
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/hakkimizda"
                className="inline-flex items-center gap-2 border border-[#0A0A0A] px-8 py-4 text-[11px] tracking-[0.24em] uppercase text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition"
              >
                Marka Hikayesi
              </Link>
            </div>

            <div className="pt-6 border-t border-[#E4E1D8] flex flex-wrap items-center gap-x-10 gap-y-3 text-[10px] tracking-[0.24em] uppercase text-[#66645E]">
              <span>01 · 3D İnceleme</span>
              <span>02 · Siyah-Beyaz Hediye Paketi</span>
              <span>03 · WhatsApp Sipariş</span>
            </div>
          </div>

          {/* 3D Vitrine Stage */}
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-md relative p-2.5 border border-[#0A0A0A]/15 bg-white shadow-[0_30px_70px_-30px_rgba(10,10,10,0.35)]">
              <div className="aspect-[4/5] bg-[#0A0A0A] relative overflow-hidden">
                <ThreeHeroScene />
                <div className="pointer-events-none absolute top-5 left-5 right-5 flex justify-between items-center text-[9px] tracking-[0.3em] uppercase text-white/55">
                  <span>Interactive 3D</span>
                  <span>No. 01</span>
                </div>
                <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-end justify-between border-t border-white/15 pt-3.5">
                  <div className="flex items-center gap-2.5">
                    <SwanLogo className="h-7 w-7" inverted />
                    <div className="leading-tight">
                      <p className="font-serif text-sm tracking-[0.14em] text-white uppercase">Zyren Versé</p>
                      <p className="text-[9px] tracking-[0.24em] text-white/50 uppercase">Signature Form</p>
                    </div>
                  </div>
                  <span className="text-[9px] tracking-[0.26em] uppercase text-white/50">Drag / Hover</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Promise Strip */}
      <div className="bg-white border-b border-[#E4E1D8]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-[10px] tracking-[0.26em] uppercase text-[#66645E]">
          <span>Zamansız Monokrom Tasarım</span>
          <span className="sm:border-x sm:border-[#E4E1D8]">Özel Siyah-Beyaz Hediye Kutusu</span>
          <span>Doğrudan WhatsApp ile Hızlı Sipariş</span>
        </div>
      </div>

      {/* Koleksiyon */}
      <section id="koleksiyon" className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-[11px] tracking-[0.24em] uppercase text-zyren-muted mb-2">Seçkin Parçalar</p>
            <h2 className="font-serif text-3xl md:text-5xl">Koleksiyon</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => setSeciliKategori("tumu")} className={`px-4 py-2 text-[11px] tracking-[0.16em] uppercase border transition ${seciliKategori === "tumu" ? "bg-zyren-black text-white border-zyren-black" : "bg-white text-zyren-black border-zyren-stone hover:border-zyren-black"}`}>
              Tümü
            </button>
            {kategoriler.map((k) => (
              <button key={k.id} onClick={() => setSeciliKategori(k.id)} className={`px-4 py-2 text-[11px] tracking-[0.16em] uppercase border transition ${seciliKategori === k.id ? "bg-zyren-black text-white border-zyren-black" : "bg-white text-zyren-black border-zyren-stone hover:border-zyren-black"}`}>
                {k.isim}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-zyren-stone text-xs">
          <div className="flex items-center gap-4">
            <span className="text-zyren-muted">{filtrelenmisUrunler.length} parça</span>
            <label className="inline-flex items-center gap-2 cursor-pointer text-zyren-muted hover:text-zyren-black">
              <input type="checkbox" checked={sadeceStokta} onChange={(e) => setSadeceStokta(e.target.checked)} />
              Sadece stokta olanlar
            </label>
          </div>
          <select value={siralama} onChange={(e) => setSiralama(e.target.value as SiralamaTipi)} className="border border-zyren-stone bg-white px-3 py-1.5 text-xs">
            <option value="one-cikan">Öne Çıkanlar</option>
            <option value="fiyat-artan">Fiyat: Düşükten Yükseğe</option>
            <option value="fiyat-azalan">Fiyat: Yüksekten Düşüğe</option>
            <option value="isim">İsim: A-Z</option>
          </select>
        </div>

        {yukleniyor ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <div key={i} className="bg-white border border-zyren-stone p-6 h-80 animate-pulse" />)}
          </div>
        ) : filtrelenmisUrunler.length === 0 ? (
          <div className="bg-white border border-zyren-stone p-12 text-center text-zyren-muted">
            <p className="font-serif text-2xl text-zyren-black mb-2">Sonuç bulunamadı</p>
            <p className="text-sm">Arama terimini veya filtreleri değiştirip tekrar deneyin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtrelenmisUrunler.map((urun) => {
              const fav = favoriler.includes(urun.id);
              return (
                <article key={urun.id} className="group editorial-card flex flex-col">
                  <div className="relative aspect-[4/5] bg-[#F2F0EA] flex items-center justify-center overflow-hidden">
                    <Link href={`/urun/${urun.slug}`} className="w-full h-full flex items-center justify-center">
                      {urun.gorsel_url ? (
                        <img src={urun.gorsel_url} alt={urun.isim} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                      ) : (
                        <div className="flex flex-col items-center gap-3 text-[#0A0A0A]/80 transition-transform duration-700 group-hover:scale-110">
                          <SwanLogo className="h-16 w-16 opacity-80" />
                          <span className="text-[10px] tracking-[0.28em] uppercase text-[#66645E]">{kategoriAdi(urun.kategori_id)}</span>
                        </div>
                      )}
                    </Link>
                    {urun.one_cikan && (
                      <span className="absolute top-3.5 left-3.5 bg-[#0A0A0A] text-white text-[9px] tracking-[0.24em] uppercase px-2.5 py-1">İmza Parça</span>
                    )}
                    <span className="absolute bottom-3.5 left-3.5 bg-[#0A0A0A]/85 text-white text-[9px] tracking-[0.22em] uppercase px-2.5 py-1 opacity-90 group-hover:opacity-100 transition">3D İncele</span>
                    <button onClick={() => toggleFavori(urun.id)} aria-label="Favorilere ekle" className="absolute top-3.5 right-3.5 h-9 w-9 bg-white/95 border border-[#E4E1D8] flex items-center justify-center hover:border-[#0A0A0A] transition">
                      <Heart className={`h-4 w-4 ${fav ? "fill-[#0A0A0A] text-[#0A0A0A]" : "text-[#0A0A0A]"}`} />
                    </button>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-[10px] tracking-[0.26em] uppercase text-[#66645E] mb-1.5">{kategoriAdi(urun.kategori_id)}</p>
                      <Link href={`/urun/${urun.slug}`} className="hover:opacity-75 transition">
                        <h3 className="font-serif text-[26px] leading-tight text-[#0A0A0A]">{urun.isim}</h3>
                      </Link>
                      <p className="text-xs text-[#66645E] mt-2 line-clamp-2 leading-relaxed">{urun.aciklama}</p>
                    </div>
                    <div className="pt-4 border-t border-[#E4E1D8] space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg font-medium tabular-nums text-[#0A0A0A]">₺{Number(urun.fiyat).toLocaleString("tr-TR")}</span>
                        <span className="text-[10px] tracking-[0.18em] uppercase text-[#66645E]">
                          {urun.stok > 0 ? "Stokta" : "Tükendi"}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => hizliEkle(urun.id, urun.isim)} disabled={urun.stok <= 0} className="flex-1 py-2.5 bg-[#0A0A0A] text-white text-[10px] tracking-[0.22em] uppercase hover:bg-[#242424] transition disabled:opacity-40">
                          {urun.stok > 0 ? "Sepete Ekle" : "Tükendi"}
                        </button>
                        <Link href={`/urun/${urun.slug}`} aria-label="Ürün detayı" className="px-3 border border-[#E4E1D8] hover:border-[#0A0A0A] flex items-center justify-center transition">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Editorial Lookbook — Signature Duo */}
      <section className="bg-white border-t border-[#E4E1D8] py-20 md:py-28 px-5 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#66645E] mb-2">Atölye Seçkisi</p>
              <h2 className="font-serif text-3xl md:text-5xl text-[#0A0A0A]">İmza Kuğu Formları</h2>
            </div>
            <a href="#koleksiyon" className="text-[11px] tracking-[0.22em] uppercase text-[#0A0A0A] editorial-link self-start md:self-auto">
              Tümünü İncele →
            </a>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Link href="/urun/odile-ikili-kugu-kolye" className="group block border border-[#E4E1D8] hover:border-[#0A0A0A] transition bg-[#FAFAF8]">
              <div className="aspect-[16/11] bg-[#F2F0EA] overflow-hidden relative">
                <img
                  src="/urunler/odile-siyah-beyaz-ikili-kugu.jpg"
                  alt="Odile İkili Kuğu Kolye"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />
                <span className="absolute top-4 left-4 bg-[#0A0A0A] text-white text-[9px] tracking-[0.24em] uppercase px-3 py-1">No. 01 · İkili Form</span>
              </div>
              <div className="p-7 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl md:text-3xl text-[#0A0A0A]">Odile İkili Kuğu</h3>
                  <p className="text-xs text-[#66645E] mt-1">Siyah ve beyaz taşların kalp formundaki dengesi.</p>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#0A0A0A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </div>
            </Link>

            <Link href="/urun/lila-kristal-kugu-kolye" className="group block border border-[#E4E1D8] hover:border-[#0A0A0A] transition bg-[#FAFAF8]">
              <div className="aspect-[16/11] bg-[#F2F0EA] overflow-hidden relative">
                <img
                  src="/urunler/lila-kristal-kugu-kolye.jpg"
                  alt="Lila Kristal Kuğu Kolye"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />
                <span className="absolute top-4 left-4 bg-[#0A0A0A] text-white text-[9px] tracking-[0.24em] uppercase px-3 py-1">No. 02 · Kristal Seri</span>
              </div>
              <div className="p-7 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl md:text-3xl text-[#0A0A0A]">Kristal &amp; Lila Serisi</h3>
                  <p className="text-xs text-[#66645E] mt-1">Markiz kesim taşlarla sade ve ışıltılı duruş.</p>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#0A0A0A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Marka Güvenceleri & E-Bülten */}
      <section className="bg-zyren-black text-white py-20 px-5">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="grid md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <SwanLogo className="h-10 w-10" inverted />
              <h2 className="font-serif text-3xl">Minimalizm & Zarafet</h2>
              <p className="text-sm text-white/70 leading-relaxed">Zyren Versé, abartıdan uzak ama karakteri güçlü parçalarla her güne zamansız bir ışıltı katmak için doğdu.</p>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-white/15 pt-6 md:pt-0 md:pl-8 space-y-2">
              <Truck className="h-5 w-5 text-white/80" />
              <h3 className="font-serif text-xl">81 İle Gönderim</h3>
              <p className="text-xs text-white/70 leading-relaxed">Siparişleriniz özenli siyah-beyaz hediye paketlemesiyle Türkiye&apos;nin her yerine hızlıca ulaştırılır.</p>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-white/15 pt-6 md:pt-0 md:pl-8 space-y-2">
              <ShieldCheck className="h-5 w-5 text-white/80" />
              <h3 className="font-serif text-xl">Güvenli Sipariş</h3>
              <p className="text-xs text-white/70 leading-relaxed">Sepetinizi onaylayıp sipariş özetiyle birlikte tek tıkla WhatsApp üzerinden bize göndererek siparişinizi tamamlayabilirsiniz.</p>
            </div>
          </div>

          <div className="border-t border-white/15 pt-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-serif text-2xl">Yeni Koleksiyon Bülteni</h3>
              <p className="text-xs text-white/60 mt-1">Özel indirimler ve yeni parçalar çıktığında ilk sen haber al.</p>
            </div>
            <form onSubmit={bultenKayit} className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
              <input
                type="email"
                required
                value={bultenMail}
                onChange={(e) => setBultenMail(e.target.value)}
                placeholder="ornek@eposta.com"
                className="bg-zyren-charcoal border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-white/40 min-w-[240px]"
              />
              <button type="submit" className="bg-white text-zyren-black px-6 py-2.5 text-xs tracking-[0.18em] uppercase font-medium">
                Abone Ol
              </button>
            </form>
          </div>
          {bultenDurum && <p className="text-xs text-emerald-300 -mt-10">{bultenDurum}</p>}
        </div>
      </section>

      <SiteFooter />

      {/* Sepet Çekmecesi */}
      {sepetAcik && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end" onClick={() => setSepetAcik(false)}>
          <div className="bg-white w-full max-w-md h-full p-6 flex flex-col overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-zyren-stone">
              <h3 className="font-serif text-2xl">Sepetim ({sepetToplamAdet})</h3>
              <button onClick={() => setSepetAcik(false)} aria-label="Kapat"><X className="h-5 w-5" /></button>
            </div>

            {onaylananKod ? (
              <div className="py-5 space-y-4 flex-1 flex flex-col">
                <div className="text-center space-y-2">
                  <div className="h-11 w-11 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                    <MessageCircle className="h-5 w-5 text-emerald-700" />
                  </div>
                  <h4 className="font-serif text-2xl">WhatsApp&apos;tan Siparişi Gönder</h4>
                  <p className="text-xs text-zyren-muted">
                    Sipariş kodun oluşturuldu: <span className="font-mono text-zyren-black font-medium">{onaylananKod}</span>
                  </p>
                </div>

                <div className="space-y-1.5 flex-1 flex flex-col">
                  <label className="text-[10px] tracking-[0.16em] uppercase text-zyren-muted">
                    Gönderilecek Mesaj (Düzenleyebilirsin)
                  </label>
                  <textarea
                    rows={10}
                    value={whatsappMesaj}
                    onChange={(e) => setWhatsappMesaj(e.target.value)}
                    className="w-full flex-1 border border-zyren-stone bg-zyren-ivory p-3 text-xs leading-relaxed font-mono resize-none focus:outline-none focus:border-zyren-black"
                  />
                </div>

                {!whatsappNumaraTanimli && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
                    Not: Mağaza WhatsApp numarası henüz tanımlanmadı. <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> ayarlandığında mesaj doğrudan mağaza hattına yönlenir.
                  </p>
                )}

                <a
                  href={buildWhatsappUrl(whatsappMesaj)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white py-3.5 text-xs tracking-[0.16em] uppercase font-medium transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp&apos;tan Gönder
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={whatsappMesajiKopyala}
                  className="w-full inline-flex items-center justify-center gap-2 border border-zyren-black py-2.5 text-xs tracking-[0.14em] uppercase"
                >
                  {whatsappKopyalandi ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {whatsappKopyalandi ? "Mesaj Kopyalandı" : "Mesajı Kopyala"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOnaylananKod(null);
                    setWhatsappMesaj("");
                    setSepetAcik(false);
                  }}
                  className="w-full text-xs text-zyren-muted hover:underline py-1"
                >
                  Kapat
                </button>
              </div>
            ) : siparisAdimi ? (
              <form onSubmit={siparisiKaydet} className="py-4 space-y-3 flex-1 flex flex-col">
                <p className="font-serif text-xl">Teslimat Bilgileri</p>
                <input required placeholder="Ad Soyad" value={musteriAdi} onChange={(e) => setMusteriAdi(e.target.value)} className="border border-zyren-stone px-3 py-2 text-sm" />
                <input required placeholder="Telefon (05xx...)" value={telefon} onChange={(e) => setTelefon(e.target.value)} className="border border-zyren-stone px-3 py-2 text-sm" />
                <input required placeholder="Şehir" value={sehir} onChange={(e) => setSehir(e.target.value)} className="border border-zyren-stone px-3 py-2 text-sm" />
                <textarea required rows={3} placeholder="Açık Adres" value={adres} onChange={(e) => setAdres(e.target.value)} className="border border-zyren-stone px-3 py-2 text-sm" />
                <div className="pt-2 border-t border-zyren-stone flex justify-between font-medium">
                  <span>Ödenecek Toplam</span>
                  <span>₺{genelToplam.toLocaleString("tr-TR")}</span>
                </div>
                <button type="submit" disabled={siparisYukleniyor} className="w-full bg-zyren-black text-white py-3 text-xs tracking-[0.18em] uppercase">
                  {siparisYukleniyor ? "Hazırlanıyor..." : "Onayla & WhatsApp Ekranını Aç"}
                </button>
                <button type="button" onClick={() => setSiparisAdimi(false)} className="w-full text-xs text-zyren-muted hover:underline">← Sepete Dön</button>
              </form>
            ) : (
              <>
                {sepet.length > 0 && (
                  <div className="py-3 border-b border-zyren-stone space-y-2">
                    <p className="text-[11px] text-zyren-muted">
                      {kalanTutar === 0 ? "Tebrikler! Ücretsiz kargo kazandınız." : `Ücretsiz kargo için ₺${kalanTutar.toLocaleString("tr-TR")} daha ekleyin.`}
                    </p>
                    <div className="h-1.5 bg-zyren-stone overflow-hidden">
                      <div className="h-full bg-zyren-black transition-all" style={{ width: `${kargoYuzde}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex-1 py-4 space-y-3">
                  {sepet.length === 0 ? (
                    <p className="text-sm text-zyren-muted py-12 text-center">Sepetiniz şu an boş.</p>
                  ) : (
                    sepet.map((item) => {
                      const u = urunler.find((x) => x.id === item.urunId);
                      if (!u) return null;
                      return (
                        <div key={item.urunId} className="flex items-center gap-3 border border-zyren-stone p-3">
                          <div className="h-14 w-14 bg-[#F2F1EC] flex items-center justify-center text-xl shrink-0">
                            {u.gorsel_url ? <img src={u.gorsel_url} alt={u.isim} className="w-full h-full object-cover" /> : u.sembol || "◈"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-serif text-lg leading-tight truncate">{u.isim}</p>
                            <p className="text-xs text-zyren-muted">₺{Number(u.fiyat).toLocaleString("tr-TR")}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <button onClick={() => sepetAdetGuncelle(u.id, item.adet - 1)} className="h-6 w-6 border border-zyren-stone flex items-center justify-center"><Minus className="h-3 w-3" /></button>
                              <span className="text-xs w-5 text-center">{item.adet}</span>
                              <button onClick={() => sepetAdetGuncelle(u.id, item.adet + 1)} className="h-6 w-6 border border-zyren-stone flex items-center justify-center"><Plus className="h-3 w-3" /></button>
                            </div>
                          </div>
                          <button onClick={() => sepettenCikar(u.id)} className="text-[11px] text-zyren-muted hover:text-red-600">Sil</button>
                        </div>
                      );
                    })
                  )}
                </div>

                {sepet.length > 0 && (
                  <div className="pt-4 border-t border-zyren-stone space-y-3">
                    {/* Kupon Kodu */}
                    <div className="space-y-1.5">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="h-3.5 w-3.5 text-zyren-muted absolute left-2.5 top-2.5" />
                          <input value={kuponInput} onChange={(e) => setKuponInput(e.target.value.toUpperCase())} placeholder="Kupon kodu (ör: ZYREN10)" className="w-full border border-zyren-stone pl-8 pr-2 py-1.5 text-xs uppercase" />
                        </div>
                        <button type="button" onClick={kuponUygula} className="px-3 py-1.5 border border-zyren-black text-[10px] uppercase tracking-wider">Uygula</button>
                      </div>
                      {kuponMesaj && <p className="text-[11px] text-zyren-muted">{kuponMesaj}</p>}
                    </div>

                    {/* Hediye Paketi */}
                    <div className="space-y-2 border-t border-zyren-stone/60 pt-3">
                      <label className="flex items-center gap-2 text-xs cursor-pointer">
                        <input type="checkbox" checked={hediyePaketi} onChange={(e) => setHediyePaketi(e.target.checked)} />
                        <Gift className="h-3.5 w-3.5" /> Siyah-beyaz hediye paketi istiyorum
                      </label>
                      {hediyePaketi && (
                        <input value={hediyeNotu} onChange={(e) => setHediyeNotu(e.target.value)} placeholder="Hediye notunuz (opsiyonel)..." className="w-full border border-zyren-stone px-3 py-1.5 text-xs" />
                      )}
                    </div>

                    <div className="space-y-1 text-sm pt-2 border-t border-zyren-stone/60">
                      <div className="flex justify-between text-zyren-muted text-xs">
                        <span>Ara Toplam</span>
                        <span>₺{sepetToplamTutar.toLocaleString("tr-TR")}</span>
                      </div>
                      {indirimTutari > 0 && (
                        <div className="flex justify-between text-emerald-700 text-xs">
                          <span>İndirim ({aktifKupon?.kod})</span>
                          <span>-₺{indirimTutari.toLocaleString("tr-TR")}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-medium text-base">
                        <span>Toplam</span>
                        <span>₺{genelToplam.toLocaleString("tr-TR")}</span>
                      </div>
                    </div>

                    <button onClick={() => setSiparisAdimi(true)} className="w-full inline-flex items-center justify-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white py-3.5 text-xs tracking-[0.16em] uppercase font-medium transition">
                      <MessageCircle className="h-4 w-4" />
                      Sepeti Onayla (WhatsApp)
                    </button>
                    <a
                      href={sepetWhatsappUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 border border-zyren-black py-2.5 text-xs tracking-[0.14em] uppercase hover:bg-zyren-ivory transition"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Hızlı WhatsApp Mesajı
                    </a>
                    <button onClick={siparisiKopyala} className="w-full inline-flex items-center justify-center gap-2 text-[11px] text-zyren-muted hover:text-zyren-black py-1">
                      {kopyalandi ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {kopyalandi ? "Özet Kopyalandı" : "Sipariş Özetini Kopyala"}
                    </button>
                    <a href="https://instagram.com/zyrenversetr" target="_blank" rel="noopener noreferrer" className="w-full inline-flex items-center justify-center gap-2 text-xs text-zyren-muted hover:text-zyren-black py-1">
                      <Instagram className="h-3.5 w-3.5" /> Instagram DM&apos;e Git
                    </a>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Favoriler Çekmecesi */}
      {favoriAcik && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end" onClick={() => setFavoriAcik(false)}>
          <div className="bg-white w-full max-w-sm h-full p-6 flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-zyren-stone">
              <h3 className="font-serif text-2xl">Favoriler</h3>
              <button onClick={() => setFavoriAcik(false)} aria-label="Kapat"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {favoriUrunler.length === 0 ? (
                <p className="text-sm text-zyren-muted py-10 text-center">Henüz favori ürün eklemediniz.</p>
              ) : (
                favoriUrunler.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 border border-zyren-stone p-3">
                    <Link href={`/urun/${u.slug}`} onClick={() => setFavoriAcik(false)} className="h-12 w-12 bg-[#F2F1EC] flex items-center justify-center text-xl">
                      {u.gorsel_url ? <img src={u.gorsel_url} alt={u.isim} className="w-full h-full object-cover" /> : u.sembol || "◈"}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/urun/${u.slug}`} onClick={() => setFavoriAcik(false)} className="font-serif text-lg leading-tight truncate block hover:underline">{u.isim}</Link>
                      <p className="text-xs text-zyren-muted">₺{Number(u.fiyat).toLocaleString("tr-TR")}</p>
                    </div>
                    <button onClick={() => toggleFavori(u.id)} className="text-xs text-zyren-muted hover:text-zyren-black">Kaldır</button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {/* Sabit WhatsApp İletişim Butonu */}
      <a
        href="https://wa.me/905052645542?text=Merhaba%20Zyren%20Vers%C3%A9%2C%20%C3%BCr%C3%BCnleriniz%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp ile yazın"
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 bg-[#0A0A0A] hover:bg-[#16A34A] text-white px-4 py-3 text-[10px] tracking-[0.2em] uppercase shadow-xl transition-colors"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}