import { Check, X, Paperclip } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole, currentSlot } from "@/lib/auth";
import { decide } from "@/app/actions";
import { PageHeader, StatusBadge, fmt } from "@/components/ui";

export default async function Persetujuan() {
  const user = await requireRole("TL", "MANAJER");
  const pending = user.role === "TL" ? "MENUNGGU_TL" : "MENUNGGU_MANAJER";
  const rows = await prisma.leaveRequest.findMany({ where: { status: pending }, include: { user: true }, orderBy: { createdAt: "asc" } });
  const Item = ({ k, v }: { k: string; v: string }) => <div><dt className="text-xs text-slate-400">{k}</dt><dd>{v}</dd></div>;
  return (
    <>
      <PageHeader title="Persetujuan Cuti" desc={`Pengajuan yang menunggu keputusan ${user.role === "TL" ? "Team Leader" : "Manajer"}.`} />
      <div className="space-y-4">
        {rows.map((r) => (
          <form key={r.id} action={decide} className="card p-5">
            <input type="hidden" name="id" value={r.id} />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="font-semibold text-slate-900">{r.user.name} <span className="font-normal text-slate-400">• {r.user.email}</span></p>
                <p className="mt-1 text-sm text-slate-600">{fmt(r.startDate)} – {fmt(r.endDate)} ({r.days} hari) • sudah cuti tahun ini: {r.takenThisYear} hari</p></div>
              <StatusBadge status={r.status} />
            </div>
            <dl className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-3">
              <Item k="PT" v={r.company ?? "-"} /><Item k="Divisi" v={r.division ?? "-"} /><Item k="Jenis cuti" v={r.leaveType ?? "-"} />
              <Item k="Alasan" v={r.reason} /><Item k="Alamat selama cuti" v={r.address} /><Item k="No. HP" v={r.phone} />
            </dl>
            {r.attachmentPath && <a href={`/api/lampiran/${r.id}?s=${currentSlot()}`} target="_blank" className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-pln-light px-3 py-1.5 text-xs font-semibold text-pln-dark"><Paperclip size={14} />Lihat lampiran: {r.attachmentName}</a>}
            {r.tlNote && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm"><b>Catatan Team Leader:</b> {r.tlNote}{r.approvedDays !== null && r.approvedDays !== r.days ? ` (disetujui TL: ${r.approvedDays} hari)` : ""}</p>}
            <div className="mt-4 grid gap-3 md:grid-cols-[160px_1fr]">
              <div><label className="label">Hari disetujui</label>
                <input name="approvedDays" type="number" min={1} max={r.days} defaultValue={r.approvedDays ?? r.days} className="input" /></div>
              <div><label className="label">Catatan / keterangan</label>
                <textarea name="note" rows={2} className="input" placeholder="Contoh: hari cuti dikurangi dari 5 menjadi 3 hari karena jadwal tugas" /></div>
            </div>
            <div className="mt-3 flex gap-3">
              <button name="decision" value="approve" className="btn bg-emerald-600 shadow-emerald-600/20 hover:bg-emerald-700"><Check size={16} />Setujui</button>
              <button name="decision" value="reject" className="btn bg-rose-600 shadow-rose-600/20 hover:bg-rose-700"><X size={16} />Tolak</button>
            </div>
          </form>))}
        {!rows.length && <div className="card p-10 text-center text-slate-400">Tidak ada pengajuan yang menunggu. 🎉</div>}
      </div>
    </>
  );
}
