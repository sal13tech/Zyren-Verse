export interface WhatsappKalem {
  isim: string;
  adet: number;
  fiyat: number;
}

export interface WhatsappSiparisDetay {
  siparisKodu?: string | null;
  kalemler: WhatsappKalem[];
  araToplam: number;
  kuponKodu?: string | null;
  indirimTutari?: number;
  genelToplam: number;
  hediyePaketi?: boolean;
  hediyeNotu?: string;
  musteriAdi?: string;
  telefon?: string;
  sehir?: string;
  adres?: string;
  ucretsizKargo?: boolean;
}

const DEFAULT_WHATSAPP_NUMBER = "905052645542";

export function getWhatsappNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER;
  return raw.replace(/\D/g, "");
}

export function buildWhatsappOrderMessage(d: WhatsappSiparisDetay): string {
  const satirlar = d.kalemler.map(
    (k) => `• ${k.isim} x${k.adet} — ₺${(Number(k.fiyat) * k.adet).toLocaleString("tr-TR")}`
  );

  const bolumler: string[] = [
    "Merhaba Zyren Versé, sipariş vermek istiyorum:",
    "",
  ];

  if (d.siparisKodu) {
    bolumler.push(`*Sipariş Kodu:* ${d.siparisKodu}`);
    bolumler.push("");
  }

  bolumler.push("*Sepet İçeriği:*");
  bolumler.push(...satirlar);
  bolumler.push("");

  bolumler.push(`Ara Toplam: ₺${d.araToplam.toLocaleString("tr-TR")}`);
  if (d.kuponKodu && d.indirimTutari && d.indirimTutari > 0) {
    bolumler.push(`Kupon (${d.kuponKodu}): -₺${d.indirimTutari.toLocaleString("tr-TR")}`);
  }
  if (d.ucretsizKargo) {
    bolumler.push("Kargo: Ücretsiz");
  }
  bolumler.push(`*Toplam Tutar: ₺${d.genelToplam.toLocaleString("tr-TR")}*`);

  if (d.hediyePaketi) {
    bolumler.push("");
    bolumler.push("Hediye Paketi: Siyah-beyaz hediye paketi istiyorum.");
    if (d.hediyeNotu && d.hediyeNotu.trim()) {
      bolumler.push(`Hediye Notu: ${d.hediyeNotu.trim()}`);
    }
  }

  if (d.musteriAdi || d.telefon || d.sehir || d.adres) {
    bolumler.push("");
    bolumler.push("*Teslimat Bilgileri:*");
    if (d.musteriAdi) bolumler.push(`Ad Soyad: ${d.musteriAdi.trim()}`);
    if (d.telefon) bolumler.push(`Telefon: ${d.telefon.trim()}`);
    if (d.sehir) bolumler.push(`Şehir: ${d.sehir.trim()}`);
    if (d.adres) bolumler.push(`Adres: ${d.adres.trim()}`);
  }

  return bolumler.join("\n");
}

export function buildWhatsappUrl(message: string): string {
  const num = getWhatsappNumber();
  const encoded = encodeURIComponent(message);
  return num ? `https://wa.me/${num}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}
