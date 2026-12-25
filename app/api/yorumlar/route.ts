import { NextResponse } from "next/server";
import { ekleYorum, getUrunYorumlari } from "@/lib/storage-v3";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const urunId = searchParams.get("urunId");
  if (!urunId) return NextResponse.json({ yorumlar: [] });
  return NextResponse.json({ yorumlar: await getUrunYorumlari(urunId) });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.urunId || !body?.yazarAdi || !body?.yorum) {
      return NextResponse.json({ error: "Ad ve yorum alanları zorunludur." }, { status: 400 });
    }
    const puan = Math.min(5, Math.max(1, Number(body.puan) || 5));
    const yeni = await ekleYorum(String(body.urunId), String(body.yazarAdi), puan, String(body.yorum));
    return NextResponse.json({ yorum: yeni }, { status: 201 });
  } catch (err) {
    console.error("POST /api/yorumlar hatası:", err);
    return NextResponse.json({ error: "Yorum kaydedilemedi." }, { status: 500 });
  }
}
