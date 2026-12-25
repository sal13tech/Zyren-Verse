import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { guncelleKategori, silKategori } from "@/lib/storage";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const kategori = await guncelleKategori(id, body);
    if (!kategori) {
      return NextResponse.json({ error: "Kategori bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ kategori });
  } catch (err) {
    console.error("PUT /api/kategoriler/[id] hatası:", err);
    return NextResponse.json({ error: "Kategori güncellenemedi." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const silindi = await silKategori(id);
    if (!silindi) {
      return NextResponse.json({ error: "Kategori bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ basarili: true });
  } catch (err) {
    console.error("DELETE /api/kategoriler/[id] hatası:", err);
    return NextResponse.json({
      error: "Bu kategoriye bağlı ürünler olabilir. Önce ürünleri taşıyın veya silin.",
    }, { status: 409 });
  }
}
