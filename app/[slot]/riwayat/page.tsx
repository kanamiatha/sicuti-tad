import Link from "next/link";
import { Paperclip } from "lucide-react";
import { cancelLeave } from "@/app/actions";
import { CancelButton } from "@/components/forms";
import { prisma } from "@/lib/prisma";
import { requireRole, sp, currentSlot } from "@/lib/auth";
import { PageHeader, StatusBadge, fmt, addDays, effDays } from "@/components/ui";

export default async function Riwayat() {
  const user = await requireRole("TAD");
  const rows = await prisma.leaveRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="Riwayat Cuti" desc="Pantau status dan keputusan setiap pengajuan Anda." />
      <div className="space-y-4">
        {rows.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{fmt(r.startDate)} – {fmt(addDays(r.startDate, effDays(r) - 1))} <span className="font-normal text-slate-400">({effDays(r)} hari {r.status === "DISETUJUI" ? "disetujui" : "diajukan"})</span></p>
                <p className="mt-1 text-xs text-slate-400">{[r.leaveType, r.company, r.division].filter(Boolean).join(" • ")}</p>
                <p className="mt-2 text-sm text-slate-600">{r.reason}</p>
                {r.attachmentPath && <a href={`/api/lampiran/${r.id}?s=${currentSlot()}`} target="_blank" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-pln"><Paperclip size={13} />{r.attachmentName}</a>}
              </div>
              <StatusBadge status={r.status} />
            </div>
            {(r.status === "DISETUJUI" || r.status === "MENUNGGU_MANAJER") && r.approvedDays !== null && r.approvedDays !== r.days &&
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{r.status === "DISETUJUI" ? "Hari yang disetujui" : "Disetujui sementara oleh Team Leader"}: <b>{r.approvedDays} hari</b> ({fmt(r.startDate)} – {fmt(addDays(r.startDate, r.approvedDays - 1))}), dari {r.days} hari yang diajukan.</p>}
            {(r.status === "MENUNGGU_TL" || r.status === "MENUNGGU_MANAJER") && (
              <div className="mt-4 flex items-center gap-2">
                {r.status === "MENUNGGU_TL" && <Link href={sp(`/riwayat/${r.id}/edit`)} className="rounded-lg bg-pln-light px-3 py-1.5 text-xs font-semibold text-pln-dark hover:bg-sky-100">Edit</Link>}
                <form action={cancelLeave}><input type="hidden" name="id" value={r.id} /><CancelButton /></form>
              </div>)}
            {(r.tlNote || r.managerNote) && (
              <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                {r.tlNote && <p><b>Team Leader:</b> {r.tlNote}</p>}{r.managerNote && <p><b>Manajer:</b> {r.managerNote}</p>}</div>)}
          </div>))}
        {!rows.length && <div className="card p-10 text-center text-slate-400">Belum ada riwayat pengajuan.</div>}
      </div>
    </>
  );
}
