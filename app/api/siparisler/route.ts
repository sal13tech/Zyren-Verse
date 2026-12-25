import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSiparisler, olusturSiparis } from "@/lib/storage-v3";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }
  return NextResponse.json({ siparisler: await getSiparisler() });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.musteri_adi || !body?.telefon || !body?.sehir || !body?.adres || !Array.isArray(body?.kalemler_json)) {
      return NextResponse.json({ error: "Lütfen tüm teslimat alanlarını doldurun." }, { status: 400 });
    }
    const siparis = await olusturSiparis({
      musteri_adi: String(body.musteri_adi).trim(),
      telefon: String(body.telefon).trim(),
      sehir: String(body.sehir).trim(),
      adres: String(body.adres).trim(),
      hediye_paketi: Boolean(body.hediye_paketi),
      hediye_notu: String(body.hediye_notu || "").trim(),
      kupon_kodu: body.kupon_kodu ? String(body.kupon_kodu) : null,
      indirim_tutari: Number(body.indirim_tutari) || 0,
      toplam_tutar: Number(body.toplam_tutar) || 0,
      kalemler_json: body.kalemler_json,
    });
    return NextResponse.json({ siparis }, { status: 201 });
  } catch (err) {
    console.error("POST /api/siparisler hatası:", err);
    return NextResponse.json({ error: "Sipariş kaydedilemedi." }, { status: 500 });
  }
}
