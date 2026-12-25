import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { guncelleSiparisDurumu } from "@/lib/storage-v3";

const IZINLI_DURUMLAR = ["Yeni", "Hazırlanıyor", "Kargoda", "Teslim Edildi", "İptal"];

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const durum = String(body?.durum || "");
  if (!IZINLI_DURUMLAR.includes(durum)) {
    return NextResponse.json({ error: "Geçersiz sipariş durumu." }, { status: 400 });
  }
  const ok = await guncelleSiparisDurumu(id, durum);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Sipariş bulunamadı." }, { status: 404 });
}
