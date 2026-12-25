import { NextResponse } from "next/server";
import { getTumVeri } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const veri = await getTumVeri();
    return NextResponse.json(veri);
  } catch (err) {
    console.error("GET /api/veri hatası:", err);
    return NextResponse.json({ error: "Veri alınamadı." }, { status: 500 });
  }
}
