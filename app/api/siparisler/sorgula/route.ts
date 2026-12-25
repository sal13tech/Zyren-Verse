import { NextResponse } from "next/server";
import { getSiparisler } from "@/lib/storage-v3";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = String(searchParams.get("id") || "").trim().toUpperCase();
  if (!id) {
    return NextResponse.json({ error: "Lütfen sipariş numaranızı girin." }, { status: 400 });
  }

  const liste = await getSiparisler();
  const siparis = liste.find((s) => s.id.toUpperCase() === id);
  if (!siparis) {
    return NextResponse.json({ error: "Bu numarayla eşleşen sipariş bulunamadı." }, { status: 404 });
  }

  // Gizlilik için tam telefon/adres döndürülmez
  return NextResponse.json({
    siparis: {
      id: siparis.id,
      sehir: siparis.sehir,
      durum: siparis.durum,
      toplam_tutar: siparis.toplam_tutar,
      hediye_paketi: siparis.hediye_paketi,
      kalemler: (siparis.kalemler_json || []).map((k) => ({
        isim: k.isim,
        adet: k.adet,
      })),
      olusturma_tarihi: siparis.olusturma_tarihi,
    },
  });
}
