"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import type { Kategori, Urun } from "@/lib/types";

export interface SepetKalemi {
  urunId: string;
  adet: number;
}

interface StoreContextValue {
  kategoriler: Kategori[];
  urunler: Urun[];
  veritabaniBagli: boolean;
  yukleniyor: boolean;
  favoriler: string[];
  toggleFavori: (urunId: string) => void;
  sepet: SepetKalemi[];
  sepetToplamAdet: number;
  sepetToplamTutar: number;
  sepeteEkle: (urunId: string, adet?: number) => void;
  sepetAdetGuncelle: (urunId: string, adet: number) => void;
  sepettenCikar: (urunId: string) => void;
  sepetiTemizle: () => void;
  veriyiYenile: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [kategoriler, setKategoriler] = useState<Kategori[]>([]);
  const [urunler, setUrunler] = useState<Urun[]>([]);
  const [veritabaniBagli, setVeritabaniBagli] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [favoriler, setFavoriler] = useState<string[]>([]);
  const [sepet, setSepet] = useState<SepetKalemi[]>([]);

  useEffect(() => {
    try {
      const savedFav = localStorage.getItem("zyren_favoriler");
      if (savedFav) setFavoriler(JSON.parse(savedFav));
      const savedSepet = localStorage.getItem("zyren_sepet");
      if (savedSepet) setSepet(JSON.parse(savedSepet));
    } catch {
      // localStorage erişilemiyorsa sessizce geç
    }
  }, []);

  const veriyiYenile = useCallback(async () => {
    setYukleniyor(true);
    try {
      const res = await fetch("/api/veri", { cache: "no-store" });
      if (!res.ok) throw new Error("Veri alınamadı");
      const data = await res.json();
      setKategoriler(data.kategoriler ?? []);
      setUrunler(data.urunler ?? []);
      setVeritabaniBagli(Boolean(data.veritabaniBagli));
    } catch (err) {
      console.error("Mağaza verisi yüklenirken hata:", err);
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    veriyiYenile();
  }, [veriyiYenile]);

  const toggleFavori = useCallback((urunId: string) => {
    setFavoriler((onceki) => {
      const yeni = onceki.includes(urunId)
        ? onceki.filter((id) => id !== urunId)
        : [...onceki, urunId];
      try {
        localStorage.setItem("zyren_favoriler", JSON.stringify(yeni));
      } catch {}
      return yeni;
    });
  }, []);

  const sepetKaydet = useCallback((yeni: SepetKalemi[]) => {
    setSepet(yeni);
    try {
      localStorage.setItem("zyren_sepet", JSON.stringify(yeni));
    } catch {}
  }, []);

  const sepeteEkle = useCallback(
    (urunId: string, adet = 1) => {
      setSepet((onceki) => {
        const mevcut = onceki.find((k) => k.urunId === urunId);
        const yeni = mevcut
          ? onceki.map((k) => (k.urunId === urunId ? { ...k, adet: k.adet + adet } : k))
          : [...onceki, { urunId, adet }];
        try {
          localStorage.setItem("zyren_sepet", JSON.stringify(yeni));
        } catch {}
        return yeni;
      });
    },
    []
  );

  const sepetAdetGuncelle = useCallback(
    (urunId: string, adet: number) => {
      if (adet <= 0) {
        sepetKaydet(sepet.filter((k) => k.urunId !== urunId));
        return;
      }
      sepetKaydet(sepet.map((k) => (k.urunId === urunId ? { ...k, adet } : k)));
    },
    [sepet, sepetKaydet]
  );

  const sepettenCikar = useCallback(
    (urunId: string) => {
      sepetKaydet(sepet.filter((k) => k.urunId !== urunId));
    },
    [sepet, sepetKaydet]
  );

  const sepetiTemizle = useCallback(() => sepetKaydet([]), [sepetKaydet]);

  const sepetToplamAdet = useMemo(
    () => sepet.reduce((sum, item) => sum + item.adet, 0),
    [sepet]
  );

  const sepetToplamTutar = useMemo(() => {
    return sepet.reduce((sum, item) => {
      const urun = urunler.find((u) => u.id === item.urunId);
      return sum + (urun ? Number(urun.fiyat) * item.adet : 0);
    }, 0);
  }, [sepet, urunler]);

  return (
    <StoreContext.Provider
      value={{
        kategoriler,
        urunler,
        veritabaniBagli,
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
        veriyiYenile,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore yalnızca StoreProvider içinde kullanılabilir.");
  }
  return ctx;
}
