"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Tag,
  Settings,
  ExternalLink,
  LogOut,
  Box,
} from "lucide-react";
import { SwanLogo } from "./SwanLogo";

const MENU = [
  { href: "/admin", label: "Genel Bakış", icon: LayoutDashboard },
  { href: "/admin/siparisler", label: "Siparişler", icon: ShoppingCart },
  { href: "/admin/urunler", label: "Katalog", icon: Package },
  { href: "/admin/kategoriler", label: "Kategoriler", icon: FolderTree },
  { href: "/admin/kuponlar", label: "Kampanyalar", icon: Tag },
  { href: "/admin/ayarlar", label: "Sistem", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function cikisYap() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/giris");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#0A0A0A] flex flex-col md:flex-row">
      <aside className="w-full md:w-[252px] bg-[#0A0A0A] text-white flex flex-col shrink-0 border-r border-white/10">
        <div className="px-6 py-6 border-b border-white/10 flex items-center gap-3">
          <SwanLogo className="h-8 w-8" inverted />
          <div className="leading-none">
            <p className="font-serif text-lg tracking-[0.14em] uppercase">Zyren Versé</p>
            <p className="text-[9px] tracking-[0.26em] uppercase text-white/45 mt-1.5">Atelier Console</p>
          </div>
        </div>

        <div className="px-6 pt-5 pb-2 text-[9px] tracking-[0.26em] uppercase text-white/35">Yönetim</div>
        <nav className="flex-1 px-3 pb-4 flex md:flex-col gap-0.5 overflow-x-auto">
          {MENU.map((item) => {
            const Icon = item.icon;
            const aktif = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-[11px] tracking-[0.12em] uppercase whitespace-nowrap transition rounded-sm ${
                  aktif
                    ? "bg-white text-[#0A0A0A] font-medium"
                    : "text-white/65 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1.5">
          <div className="px-3 py-2 text-[10px] text-white/45 flex items-center gap-2 tracking-wider uppercase">
            <Box className="h-3.5 w-3.5" /> Three.js 3D Aktif
          </div>
          <Link href="/" className="flex items-center gap-2 px-3 py-2 text-[11px] text-white/70 hover:text-white transition">
            <ExternalLink className="h-3.5 w-3.5" /> Vitrini Aç
          </Link>
          <button
            onClick={cikisYap}
            className="w-full flex items-center gap-2 px-3 py-2 text-[11px] text-white/60 hover:text-red-300 transition text-left"
          >
            <LogOut className="h-3.5 w-3.5" /> Güvenli Çıkış
          </button>
        </div>
      </aside>

      <main className="flex-1 px-6 md:px-10 py-8 md:py-10 max-w-[1220px] w-full mx-auto">{children}</main>
    </div>
  );
}
