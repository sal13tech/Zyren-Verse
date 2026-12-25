# Zyren Versé v4 — Three.js 3D Atelier & Yönetim Paneli

Minimalist siyah-beyaz kimliği, **Three.js 3D etkileşimli mücevher sahnesi**, 360° ürün inceleme modu ve editoryal **Atelier Console** yönetim paneliyle **Zyren Versé v4**.

## Kurulum (VS Code)

```bash
npm install
npm run dev
```

- `three` ve `@types/three` bağımlılıkları `package.json` dosyasına eklidir.
- Ana Sayfa: `http://localhost:3000` (Hero alanında fareye duyarlı canlı 3D heykel)
- Ürün Detay: `http://localhost:3000/urun/odile-kolye` (360° döndürülebilir **3D İnceleme** / Ürün Görseli geçişi)
- Yönetim Paneli: `http://localhost:3000/admin` (Varsayılan yerel şifre: `zyren2026`, `.env.local` içinde `ADMIN_PASSWORD` ile değiştirebilirsin)
- Veritabanı: `sql/schema.sql` dosyasını Neon SQL Editor'da çalıştır.
