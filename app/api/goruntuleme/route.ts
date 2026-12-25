import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getZiyaretIstatistikleri, kaydetGoruntuleme } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const istatistik = await getZiyaretIstatistikleri();
    return NextResponse.json(istatistik);
  } catch (err) {
    console.error("GET /api/goruntuleme hatası:", err);
    return NextResponse.json({ error: "Ziyaret istatistikleri alınamadı." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const sayfaYolu = typeof body.sayfaYolu === "string" ? body.sayfaYolu : "/";
    const ziyaretciAnahtari =
      typeof body.ziyaretciAnahtari === "string" ? body.ziyaretciAnahtari : undefined;
    const referrer = typeof body.referrer === "string" ? body.referrer : undefined;

    await kaydetGoruntuleme(sayfaYolu, ziyaretciAnahtari, referrer);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/goruntuleme hatası:", err);
    return NextResponse.json({ error: "Görüntüleme kaydedilemedi." }, { status: 500 });
  }
}
