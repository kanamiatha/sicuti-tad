import { requireRole } from "@/lib/auth";
import { PasswordForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";

export default async function Pengaturan() {
  const user = await requireRole();
  return (
    <>
      <PageHeader title="Pengaturan" desc={`Akun: ${user.name} • ${user.email}`} />
      <PasswordForm />
    </>
  );
}
