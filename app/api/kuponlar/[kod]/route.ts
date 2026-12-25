import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { silKupon } from "@/lib/storage-v3";

export async function DELETE(_req: Request, context: { params: Promise<{ kod: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }
  const { kod } = await context.params;
  const ok = await silKupon(kod);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Kupon bulunamadı." }, { status: 404 });
}
