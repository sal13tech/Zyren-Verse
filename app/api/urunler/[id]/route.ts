import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { guncelleUrun, silUrun } from "@/lib/storage";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const urun = await guncelleUrun(id, body);
    if (!urun) {
      return NextResponse.json({ error: "Ürün bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ urun });
  } catch (err) {
    console.error("PUT /api/urunler/[id] hatası:", err);
    return NextResponse.json({ error: "Ürün güncellenemedi." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const silindi = await silUrun(id);
    if (!silindi) {
      return NextResponse.json({ error: "Ürün bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ basarili: true });
  } catch (err) {
    console.error("DELETE /api/urunler/[id] hatası:", err);
    return NextResponse.json({ error: "Ürün silinemedi." }, { status: 500 });
  }
}
