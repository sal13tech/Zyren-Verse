import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/auth";

const MAX_BLOB_BOYUT = 5 * 1024 * 1024; // 5 MB (Vercel Blob)
const MAX_FALLBACK_BOYUT = 2 * 1024 * 1024; // 2 MB (Data URL fallback)

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Yalnızca görsel dosyaları (JPG, PNG, WEBP) yüklenebilir." }, { status: 400 });
    }
    if (file.size > MAX_BLOB_BOYUT) {
      return NextResponse.json({ error: "Dosya boyutu en fazla 5 MB olabilir." }, { status: 400 });
    }

    // 1. Öncelik: Vercel Blob tanımlıysa doğrudan buluta yükle
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const blob = await put(`zyren/${Date.now()}-${safeName}`, file, {
        access: "public",
      });
      return NextResponse.json({ url: blob.url, depolama: "vercel-blob" });
    }

    // 2. Fallback: Token henüz tanımlı değilse 2 MB'a kadar Data URL döndür
    if (file.size > MAX_FALLBACK_BOYUT) {
      return NextResponse.json(
        {
          error:
            "BLOB_READ_WRITE_TOKEN tanımlı değilken en fazla 2 MB görsel yüklenebilir. Daha büyük görseller için Vercel Blob token'ı ekleyin veya görsel URL'si yapıştırın.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const dataUrl = `data:${file.type};base64,${base64}`;
    return NextResponse.json({ url: dataUrl, depolama: "data-url" });
  } catch (err) {
    console.error("POST /api/upload hatası:", err);
    return NextResponse.json({ error: "Görsel yüklenemedi." }, { status: 500 });
  }
}
