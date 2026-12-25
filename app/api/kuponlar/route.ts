import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ekleKupon, getKuponlar } from "@/lib/storage-v3";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }
  return NextResponse.json({ kuponlar: await getKuponlar() });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const kod = String(body?.kod || "").trim().toUpperCase();
  const yuzde = Number(body?.yuzde);
  if (!kod || !Number.isFinite(yuzde) || yuzde < 1 || yuzde > 90) {
    return NextResponse.json({ error: "Geçerli bir kupon kodu ve 1-90 arası yüzde girin." }, { status: 400 });
  }
  const kupon = await ekleKupon(kod, Math.round(yuzde), String(body?.aciklama || "").trim());
  return NextResponse.json({ kupon }, { status: 201 });
}
