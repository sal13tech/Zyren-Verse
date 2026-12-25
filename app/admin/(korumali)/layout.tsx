import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";

export default async function KorumaliAdminLayout({ children }: { children: React.ReactNode }) {
  const girisYapildi = await isAdminAuthenticated();
  if (!girisYapildi) {
    redirect("/admin/giris");
  }
  return <AdminShell>{children}</AdminShell>;
}
