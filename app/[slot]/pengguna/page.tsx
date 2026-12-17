import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole, sp } from "@/lib/auth";
import { updateUser, deleteUser } from "@/app/actions";
import { DeleteButton, UserForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";

export default async function Pengguna({ searchParams }: { searchParams: { edit?: string; error?: string } }) {
  const admin = await requireRole("ADMIN");
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  const editing = users.find((u) => u.id === searchParams.edit);
  return (
    <>
      <PageHeader title="Pengelolaan Pengguna" desc="Tambah, ubah, atau hapus akun dan hak akses berdasarkan peran." />
      <div className="grid gap-6 lg:grid-cols-3">
        {editing ? (
          <form action={updateUser} className="card space-y-4 p-6">
            <h2 className="font-semibold text-slate-900">Edit Akun</h2>
            {searchParams.error && <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">Email/nama tidak valid, atau email/NIP sudah dipakai.</p>}
            <input type="hidden" name="id" value={editing.id} />
            <input name="email" type="email" defaultValue={editing.email} className="input" placeholder="Email" required />
            <input name="nip" defaultValue={editing.nip ?? ""} className="input" placeholder="NIP (boleh dikosongkan)" />
            <input name="name" defaultValue={editing.name} className="input" placeholder="Nama" required />
            <input name="company" defaultValue={editing.company ?? ""} className="input" placeholder="Perusahaan" />
            <select name="role" defaultValue={editing.role} disabled={editing.id === admin.id} className="input">
              <option value="TAD">TAD</option><option value="TL">Team Leader</option><option value="MANAJER">Manajer</option><option value="ADMIN">Admin</option></select>
            <input name="password" type="password" className="input" placeholder="Kata sandi baru (kosongkan jika tidak diubah)" />
            <div className="flex gap-3"><button className="btn flex-1">Simpan</button>
              <Link href={sp("/pengguna")} className="inline-flex flex-1 items-center justify-center rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600">Batal</Link></div>
          </form>
        ) : <UserForm />}
        <div className="card overflow-x-auto lg:col-span-2">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>
              <th className="px-5 py-3">Email</th><th className="px-5 py-3">NIP</th><th className="px-5 py-3">Nama</th><th className="px-5 py-3">Peran</th><th className="px-5 py-3">Perusahaan</th><th className="px-5 py-3">Aksi</th></tr></thead>
            <tbody className="divide-y">{users.map((u) => (
              <tr key={u.id} className={u.id === editing?.id ? "bg-pln-light/50" : ""}>
                <td className="px-5 py-3 text-xs">{u.email}</td><td className="px-5 py-3 font-mono text-xs">{u.nip ?? "-"}</td><td className="px-5 py-3 font-medium">{u.name}</td>
                <td className="px-5 py-3"><span className="rounded-full bg-pln-light px-2.5 py-1 text-xs font-semibold text-pln-dark">{u.role}</span></td>
                <td className="px-5 py-3 text-slate-500">{u.company ?? "-"}</td>
                <td className="px-5 py-3"><div className="flex items-center gap-2">
                  <Link href={sp(`/pengguna?edit=${u.id}`)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">Edit</Link>
                  {u.id !== admin.id && <form action={deleteUser}><input type="hidden" name="id" value={u.id} /><DeleteButton /></form>}
                </div></td></tr>))}</tbody>
          </table>
        </div>
      </div>
    </>
  );
}
