import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ekleUrun, getTumVeri } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const veri = await getTumVeri();
  return NextResponse.json({ urunler: veri.urunler });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body?.isim || !body?.kategori_id) {
      return NextResponse.json({ error: "Ürün adı ve kategori zorunludur." }, { status: 400 });
    }
    const urun = await ekleUrun(body);
    return NextResponse.json({ urun }, { status: 201 });
  } catch (err) {
    console.error("POST /api/urunler hatası:", err);
    return NextResponse.json({ error: "Ürün eklenemedi." }, { status: 500 });
  }
}
