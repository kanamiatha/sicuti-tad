# SICUTI TAD – Sistem Informasi Pengajuan & Monitoring Cuti TAD (PLN ULP Ampera Palembang)

Next.js 14 • TypeScript • Tailwind CSS • Prisma • PostgreSQL

## Menjalankan di VS Code
1. `npm install`
2. Salin `.env.example` menjadi `.env`, sesuaikan `DATABASE_URL` (buat database `sicuti_tad` di PostgreSQL).
3. `npx prisma db push` lalu `npm run db:seed`
4. `npm run dev` → buka http://localhost:3000

## Akun contoh (kata sandi: `PLNAMPERA123`)
| Email | Peran |
|---|---|
| tad1@ampera.pln, tad2@ampera.pln | TAD |
| tl@ampera.pln | Team Leader |
| manajer@ampera.pln | Manajer |
| admin@ampera.pln | Admin |

## Alur persetujuan
TAD mengajukan → Team Leader memeriksa → Manajer memutuskan → status Disetujui / Ditolak.
