import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole, sp } from "@/lib/auth";
import { takenDays } from "@/lib/leave";
import { LeaveForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";

export default async function EditLeave({ params }: { params: { id: string } }) {
  const user = await requireRole("TAD");
  const r = await prisma.leaveRequest.findUnique({ where: { id: params.id } });
  if (!r || r.userId !== user.id || r.status !== "MENUNGGU_TL") redirect(sp("/riwayat"));
  const d = (x: Date) => x.toISOString().slice(0, 10);
  return (
    <>
      <PageHeader title="Edit Pengajuan Cuti" desc="Pengajuan hanya dapat diubah selama belum diperiksa Team Leader." />
      <LeaveForm name={user.name} nip={user.nip ?? "-"} phone={r.phone} company={user.company ?? ""}
        taken={await takenDays(user.id, new Date().getFullYear())}
        initial={{ id: r.id, company: r.company ?? "", division: r.division ?? "", leaveType: r.leaveType ?? "",
          startDate: d(r.startDate), endDate: d(r.endDate), phone: r.phone, address: r.address, reason: r.reason,
          attachmentName: r.attachmentName ?? "-" }} />
    </>
  );
}
