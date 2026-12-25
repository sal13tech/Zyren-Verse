import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { sifirlaVeri } from "@/lib/storage";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    await sifirlaVeri();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/sifirla hatası:", err);
    return NextResponse.json({ error: "Veriler sıfırlanamadı." }, { status: 500 });
  }
}
