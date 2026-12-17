import { CalendarClock, Hourglass, CheckCircle2, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { PageHeader, StatusBadge, fmt, addDays, effDays } from "@/components/ui";

export default async function Dashboard() {
  const user = await requireRole();
  const where = user.role === "TAD" ? { userId: user.id } : {};
  const all = await prisma.leaveRequest.findMany({ where, include: { user: true }, orderBy: { createdAt: "desc" } });
  const count = (f: (s: string) => boolean) => all.filter((r) => f(r.status)).length;
  const stats = [
    { label: "Total Pengajuan", v: all.length, I: CalendarClock, c: "bg-pln-light text-pln" },
    { label: "Menunggu", v: count((s) => s.startsWith("MENUNGGU")), I: Hourglass, c: "bg-amber-50 text-amber-600" },
    { label: "Disetujui", v: count((s) => s === "DISETUJUI"), I: CheckCircle2, c: "bg-emerald-50 text-emerald-600" },
    { label: "Ditolak", v: count((s) => s === "DITOLAK"), I: XCircle, c: "bg-rose-50 text-rose-600" },
  ];
  return (
    <>
      <PageHeader title={`Halo, ${user.name} 👋`} desc="Ringkasan pengajuan dan monitoring cuti TAD." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, v, I, c }) => (
          <div key={label} className="card p-5">
            <div className={`mb-4 grid h-11 w-11 place-items-center rounded-xl ${c}`}><I size={22} /></div>
            <p className="text-3xl font-extrabold text-slate-900">{v}</p><p className="text-sm text-slate-500">{label}</p>
          </div>))}
      </div>
      <div className="card mt-8 overflow-hidden">
        <div className="border-b px-6 py-4 font-semibold text-slate-900">Pengajuan Terbaru</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>
              <th className="px-6 py-3">Pemohon</th><th className="px-6 py-3">Periode</th><th className="px-6 py-3">Durasi</th><th className="px-6 py-3">Status</th></tr></thead>
            <tbody className="divide-y">
              {all.slice(0, 8).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-4 font-medium">{r.user.name}<div className="text-xs font-normal text-slate-400">{r.user.email}</div></td>
                  <td className="px-6 py-4 text-slate-600">{fmt(r.startDate)} – {fmt(addDays(r.startDate, effDays(r) - 1))}</td>
                  <td className="px-6 py-4">{effDays(r)} hari{r.status === "DISETUJUI" && effDays(r) !== r.days && <span className="block text-xs text-slate-400">diajukan {r.days} hari</span>}</td><td className="px-6 py-4"><StatusBadge status={r.status} /></td></tr>))}
              {!all.length && <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400">Belum ada pengajuan.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
