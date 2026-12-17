const map: Record<string, [string, string]> = {
  MENUNGGU_TL: ["Menunggu Team Leader", "bg-amber-50 text-amber-700 ring-amber-200"],
  MENUNGGU_MANAJER: ["Menunggu Manajer", "bg-sky-50 text-sky-700 ring-sky-200"],
  DISETUJUI: ["Disetujui", "bg-emerald-50 text-emerald-700 ring-emerald-200"],
  DIBATALKAN: ["Dibatalkan", "bg-slate-100 text-slate-600 ring-slate-200"],
  DITOLAK: ["Ditolak", "bg-rose-50 text-rose-700 ring-rose-200"],
};
export function StatusBadge({ status }: { status: string }) {
  const [label, cls] = map[status];
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${cls}`}>{label}</span>;
}
export const fmt = (d: Date) => d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
export function PageHeader({ title, desc }: { title: string; desc?: string }) {
  return (<div className="mb-6"><h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
    {desc && <p className="mt-1 text-sm text-slate-500">{desc}</p>}</div>);
}
export const addDays = (d: Date, n: number) => new Date(+d + n * 86400000);
export const effDays = (r: { status: string; days: number; approvedDays: number | null }) =>
  r.status === "DISETUJUI" ? (r.approvedDays ?? r.days) : r.days;
