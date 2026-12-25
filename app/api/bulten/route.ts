import { NextResponse } from "next/server";
import { kaydetBulten } from "@/lib/storage-v3";

export async function POST(req: Request) {
  const { eposta } = await req.json().catch(() => ({}));
  if (!eposta || !String(eposta).includes("@")) {
    return NextResponse.json({ error: "Geçerli bir e-posta adresi girin." }, { status: 400 });
  }
  await kaydetBulten(String(eposta));
  return NextResponse.json({ ok: true });
}
