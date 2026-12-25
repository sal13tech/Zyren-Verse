import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/contexts/StoreContext";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://zyren-verse-lilac.vercel.app"),
  title: "Zyren Versé | Minimalist Takı, Aksesuar & Saat",
  description:
    "Her detayda zarafet, her tasarımda karakter. Zyren Versé ile günlük şıklık için zamansız kolye, küpe, bileklik, yüzük ve saat modelleri.",
  openGraph: {
    title: "Zyren Versé | Zarafetin Yeni Yorumu",
    description: "Minimalist siyah-beyaz estetiğiyle zamansız takı ve aksesuar koleksiyonu.",
    locale: "tr_TR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
