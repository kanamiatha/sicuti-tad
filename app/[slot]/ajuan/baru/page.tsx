import { requireRole } from "@/lib/auth";
import { takenDays } from "@/lib/leave";
import { LeaveForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";

export default async function NewLeave() {
  const user = await requireRole("TAD");
  const taken = await takenDays(user.id, new Date().getFullYear());
  return (<><PageHeader title="Ajukan Cuti" desc="Lengkapi formulir berikut. Pengajuan akan diperiksa Team Leader lalu Manajer." />
    <LeaveForm name={user.name} nip={user.nip ?? "-"} phone={user.phone ?? ""} taken={taken} company={user.company ?? ""} /></>);
}
