"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useFormState, useFormStatus } from "react-dom";
import { login, submitLeave, updateLeave, createUser, changePassword } from "@/app/actions";
import { COMPANIES, OTHER, LEAVE_TYPES } from "@/lib/constants";

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button className="btn w-full" disabled={pending}>{pending ? "Memproses..." : children}</button>;
}
const Err = ({ msg }: { msg: string | null }) => {
  if (!msg) return null;
  const ok = msg.startsWith("OK:");
  return <p className={`rounded-xl px-4 py-2.5 text-sm ring-1 ${ok ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{ok ? msg.slice(3) : msg}</p>;
};

export function LoginForm() {
  const [err, action] = useFormState(login, null);
  const [show, setShow] = useState(false);
  return (
    <form action={action} autoComplete="off" className="space-y-5">
      <div><label className="label">Email</label><input name="email" type="email" autoComplete="off" defaultValue="" className="input" placeholder="Masukkan email" required /></div>
      <div>
        <label className="label">Kata Sandi</label>
        <div className="relative">
          <input name="password" type={show ? "text" : "password"} autoComplete="new-password" defaultValue="" className="input pr-12" placeholder="Masukkan kata sandi" required />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-pln">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
      <Err msg={err} /><Submit>Masuk</Submit>
    </form>
  );
}

type Initial = { id: string; company: string; division: string; leaveType: string; startDate: string; endDate: string; phone: string; address: string; reason: string; attachmentName: string };

export function LeaveForm({ name, nip, phone, taken, company: userCompany, initial }: { name: string; nip: string; phone: string; taken: number; company: string; initial?: Initial }) {
  const [err, action] = useFormState(initial ? updateLeave : submitLeave, null);
  const startCompany = initial?.company ?? userCompany;
  const [company, setCompany] = useState(startCompany in COMPANIES ? startCompany : initial ? OTHER : "");
  const custom = company === OTHER;
  return (
    <form action={action} className="card grid gap-5 p-6 md:grid-cols-2">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div><label className="label">Nama</label><input className="input bg-slate-50" value={name} readOnly /></div>
      <div><label className="label">NIP</label><input className="input bg-slate-50" value={nip} readOnly /></div>

      <div>
        <label className="label">PT</label>
        <select name="company" className="input" value={company} onChange={(e) => setCompany(e.target.value)} required>
          <option value="" disabled>Pilih PT</option>
          {Object.keys(COMPANIES).map((c) => <option key={c}>{c}</option>)}
          <option value={OTHER}>Lainnya (isi sendiri)</option>
        </select>
        {custom && <input name="companyOther" defaultValue={initial && !(initial.company in COMPANIES) ? initial.company : ""} className="input mt-2" placeholder="Tulis nama PT" required />}
      </div>
      <div>
        <label className="label">Divisi</label>
        {custom ? (
          <input name="division" defaultValue={initial?.division ?? ""} className="input" placeholder="Tulis nama divisi" required />
        ) : (
          <select name="division" className="input" key={company} defaultValue={company === initial?.company ? initial?.division : ""} required disabled={!company}>
            <option value="" disabled>{company ? "Pilih divisi" : "Pilih PT terlebih dahulu"}</option>
            {(COMPANIES[company] ?? []).map((d) => <option key={d}>{d}</option>)}
          </select>
        )}
      </div>

      <div>
        <label className="label">Jenis Cuti <span className="font-normal text-slate-400">(boleh dikosongkan)</span></label>
        <select name="leaveType" className="input" defaultValue={initial?.leaveType ?? ""}>
          <option value="">— Tidak ada pilihan —</option>
          {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div><label className="label">Cuti yang Sudah Diambil Tahun Ini</label><input className="input bg-slate-50" value={`${taken} hari`} readOnly /></div>

      <div><label className="label">Tanggal Mulai</label><input type="date" name="startDate" defaultValue={initial?.startDate} className="input" required /></div>
      <div><label className="label">Tanggal Selesai</label><input type="date" name="endDate" defaultValue={initial?.endDate} className="input" required /></div>
      <div><label className="label">Nomor HP yang Dapat Dihubungi</label><input name="phone" defaultValue={initial?.phone ?? phone} className="input" required /></div>
      <div><label className="label">Alamat Selama Cuti</label><input name="address" defaultValue={initial?.address} className="input" placeholder="Alamat lengkap" required /></div>
      <div className="md:col-span-2"><label className="label">Alasan Cuti <span className="text-rose-500">*</span></label><textarea name="reason" defaultValue={initial?.reason} rows={3} className="input" placeholder="Jelaskan alasan cuti (wajib diisi)" required /></div>
      <div className="md:col-span-2">
        <label className="label">Lampiran <span className="text-rose-500">*</span></label>
        <input type="file" name="file" accept=".jpg,.jpeg,.png,.pdf" required={!initial} className="input file:mr-4 file:rounded-lg file:border-0 file:bg-pln-light file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-pln-dark" />
        <p className="mt-1.5 text-xs text-slate-500">Maksimal ukuran file lampiran 3 MB dengan format jpg, jpeg, png, atau pdf.{initial && ` Lampiran saat ini: ${initial.attachmentName}. Pilih file baru hanya jika ingin menggantinya.`}</p>
      </div>
      <div className="space-y-3 md:col-span-2"><Err msg={err} /><Submit>{initial ? "Simpan Perubahan" : "Kirim Pengajuan"}</Submit></div>
    </form>
  );
}

export function UserForm() {
  const [err, action] = useFormState(createUser, null);
  return (
    <form action={action} className="card space-y-4 p-6">
      <h2 className="font-semibold text-slate-900">Tambah Akun</h2>
      <input name="email" type="email" className="input" placeholder="Email (untuk login)" required />
      <input name="nip" className="input" placeholder="NIP (boleh dikosongkan)" />
      <input name="name" className="input" placeholder="Nama lengkap" required />
      <input name="company" className="input" placeholder="Perusahaan penyedia (opsional)" />
      <select name="role" className="input"><option value="TAD">TAD</option><option value="TL">Team Leader</option>
        <option value="MANAJER">Manajer</option><option value="ADMIN">Admin</option></select>
      <input name="password" type="password" className="input" placeholder="Kata sandi (kosong = PLNAMPERA123)" />
      <Err msg={err} /><Submit>Simpan Akun</Submit>
    </form>
  );
}

export function PasswordForm() {
  const [msg, action] = useFormState(changePassword, null);
  return (
    <form action={action} className="card max-w-md space-y-4 p-6">
      <h2 className="font-semibold text-slate-900">Ganti Kata Sandi</h2>
      <div><label className="label">Kata Sandi Saat Ini</label><input name="current" type="password" className="input" required /></div>
      <div><label className="label">Kata Sandi Baru</label><input name="next" type="password" className="input" placeholder="Minimal 6 karakter" required /></div>
      <div><label className="label">Ulangi Kata Sandi Baru</label><input name="confirm" type="password" className="input" required /></div>
      <Err msg={msg} /><Submit>Simpan Kata Sandi</Submit>
    </form>
  );
}

export function DeleteButton() {
  return (
    <button className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
      onClick={(e) => { if (!confirm("Hapus akun ini beserta seluruh pengajuan cutinya?")) e.preventDefault(); }}>Hapus</button>
  );
}

export function CancelButton() {
  return (
    <button className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
      onClick={(e) => { if (!confirm("Batalkan pengajuan cuti ini?")) e.preventDefault(); }}>Batalkan</button>
  );
}
