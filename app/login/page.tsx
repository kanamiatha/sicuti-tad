import { Zap, ShieldCheck, Clock, FileCheck2 } from "lucide-react";
import { LoginForm } from "@/components/forms";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-pln-deep via-pln-dark to-pln p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-pln-yellow/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-pln-yellow text-pln-deep"><Zap size={24} fill="currentColor" /></div>
          <div><p className="text-lg font-bold leading-none">SICUTI TAD</p><p className="text-xs text-white/70">PLN ULP Ampera Palembang</p></div>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">Pengajuan cuti, <span className="text-pln-yellow">lebih mudah</span> dan terpantau.</h1>
          <p className="mt-4 text-white/80">Ajukan cuti, pantau status persetujuan, dan telusuri riwayat dalam satu sistem terpusat.</p>
          <ul className="mt-8 space-y-4 text-sm">
            {[[FileCheck2, "Pengajuan cuti secara daring"], [Clock, "Status persetujuan real-time"], [ShieldCheck, "Hak akses sesuai peran"]].map(([I, t]: any) => (
              <li key={t} className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10"><I size={18} /></span>{t}</li>))}
          </ul>
        </div>
        <p className="relative text-xs text-white/60">© 2026 Capstone Project • Sistem Informasi UIN Raden Fatah Palembang</p>
      </section>
      <section className="grid place-items-center p-6">
        <div className="w-full max-w-sm">
          <h2 className="text-3xl font-bold text-slate-900">Selamat datang</h2>
          <p className="mb-8 mt-2 text-sm text-slate-500">Masuk menggunakan email dan kata sandi Anda.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
