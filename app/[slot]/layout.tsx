import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, FilePlus2, History, ClipboardCheck, Users, LogOut, Zap, Settings } from "lucide-react";
import { getSession, sp } from "@/lib/auth";
import { AutoRefresh } from "@/components/auto-refresh";
import { logout } from "@/app/actions";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["TAD", "TL", "MANAJER", "ADMIN"] },
  { href: "/ajuan/baru", label: "Ajukan Cuti", icon: FilePlus2, roles: ["TAD"] },
  { href: "/riwayat", label: "Riwayat Cuti", icon: History, roles: ["TAD"] },
  { href: "/persetujuan", label: "Persetujuan", icon: ClipboardCheck, roles: ["TL", "MANAJER"] },
  { href: "/pengguna", label: "Pengguna", icon: Users, roles: ["ADMIN"] },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings, roles: ["TAD", "TL", "MANAJER", "ADMIN"] },
];
const roleLabel: Record<string, string> = { TAD: "TAD", TL: "Team Leader", MANAJER: "Manajer", ADMIN: "Admin" };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  const items = nav.filter((n) => n.roles.includes(user.role));
  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-gradient-to-b from-pln-deep to-pln-dark p-5 text-white md:flex">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-pln-yellow text-pln-deep"><Zap size={22} fill="currentColor" /></div>
          <div><p className="font-bold leading-none">SICUTI TAD</p><p className="text-[11px] text-white/60">ULP Ampera Palembang</p></div>
        </div>
        <nav className="flex-1 space-y-1">
          {items.map((n) => (
            <Link key={n.href} href={sp(n.href)} className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">
              <n.icon size={18} />{n.label}</Link>))}
        </nav>
        <div className="rounded-2xl bg-white/10 p-4">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="mb-3 truncate text-xs text-white/60">{roleLabel[user.role]} • {user.email}</p>
          <form action={logout}><button className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-xs font-semibold hover:bg-white/20"><LogOut size={14} />Keluar</button></form>
        </div>
      </aside>
      <div className="flex-1">
        <header className="flex items-center justify-between border-b bg-white px-4 py-3 md:hidden">
          <span className="font-bold text-pln">SICUTI TAD</span>
          <form action={logout}><button className="text-xs font-semibold text-slate-500">Keluar</button></form>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b bg-white px-4 py-2 md:hidden">
          {items.map((n) => <Link key={n.href} href={sp(n.href)} className="whitespace-nowrap rounded-full bg-pln-light px-3 py-1.5 text-xs font-semibold text-pln-dark">{n.label}</Link>)}
        </nav>
        <AutoRefresh />
        <main className="mx-auto max-w-6xl p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
