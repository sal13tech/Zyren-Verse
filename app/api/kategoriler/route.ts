import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ekleKategori, getTumVeri } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const veri = await getTumVeri();
  return NextResponse.json({ kategoriler: veri.kategoriler });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body?.isim) {
      return NextResponse.json({ error: "Kategori adı zorunludur." }, { status: 400 });
    }
    const kategori = await ekleKategori(body);
    return NextResponse.json({ kategori }, { status: 201 });
  } catch (err) {
    console.error("POST /api/kategoriler hatası:", err);
    return NextResponse.json({ error: "Kategori eklenemedi." }, { status: 500 });
  }
}
