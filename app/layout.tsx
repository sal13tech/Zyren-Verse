import type { Metadata } from "next";
import { StoreProvider } from "@/contexts/StoreContext";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://zyren-verse-lilac.vercel.app"),
  title: {
    default: "Zyren Versé | Zamansız Takı ve Mücevher Tasarımları",
    template: "%s | Zyren Versé",
  },
  description:
    "Zyren Versé ile her detayda zarafet. Kendine özgü stilini yansıtan zamansız kolye, küpe, bileklik ve yüzük modellerini keşfet.",
  keywords: [
    "Zyren Versé",
    "takı",
    "mücevher",
    "kolye",
    "küpe",
    "bileklik",
    "yüzük",
    "kuğu kolye",
    "zamansız takı",
    "modern zarafet",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://zyren-verse-lilac.vercel.app",
    siteName: "Zyren Versé",
    title: "Zyren Versé | Zamansız Takı ve Mücevher Tasarımları",
    description:
      "Her detayda zarafet, her tasarımda karakter. Kendine özgü stilini zamansız parçalarla keşfet.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zyren Versé | Zamansız Takı ve Mücevher Tasarımları",
    description:
      "Her detayda zarafet, her tasarımda karakter. Kendine özgü stilini zamansız parçalarla keşfet.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}