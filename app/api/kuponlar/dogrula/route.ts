import { NextResponse } from "next/server";
import { dogrulaKupon } from "@/lib/storage-v3";

export async function POST(req: Request) {
  const { kod } = await req.json().catch(() => ({}));
  if (!kod) {
    return NextResponse.json({ error: "Lütfen bir kupon kodu girin." }, { status: 400 });
  }
  const kupon = await dogrulaKupon(String(kod));
  if (!kupon) {
    return NextResponse.json({ error: "Geçersiz veya süresi dolmuş kupon kodu." }, { status: 404 });
  }
  return NextResponse.json({ kupon });
}
