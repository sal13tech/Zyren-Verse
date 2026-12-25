import { NextResponse } from "next/server";
import { getAdminPassword, setAdminSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { sifre } = await req.json();
    if (!sifre || sifre !== getAdminPassword()) {
      return NextResponse.json({ error: "Şifre hatalı." }, { status: 401 });
    }
    await setAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Giriş işlemi başarısız." }, { status: 400 });
  }
}
