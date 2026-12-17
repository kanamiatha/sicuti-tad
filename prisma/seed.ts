import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const password = await bcrypt.hash("PLNAMPERA123", 10);
  const mk = (email: string, name: string, role: string, company?: string, nip?: string) =>
    prisma.user.upsert({ where: { email }, update: {}, create: { email, name, role, password, company, nip } });
  await mk("admin@ampera.pln", "Administrator", "ADMIN");
  await mk("tl@ampera.pln", "Team Leader ULP Ampera", "TL");
  await mk("manajer@ampera.pln", "Manajer ULP Ampera", "MANAJER");
  const t1 = await mk("tad1@ampera.pln", "Contoh TAD Satu", "TAD", "PT UJPK", "TAD001");
  await mk("tad2@ampera.pln", "Contoh TAD Dua", "TAD", "PT UJPK", "TAD002");
  if ((await prisma.leaveRequest.count()) === 0) {
    await prisma.leaveRequest.create({ data: {
      userId: t1.id, company: "PT UJPK", division: "Security", leaveType: "Cuti Tahunan",
      address: "Jl. Contoh No. 1, Palembang", phone: "081200000000", reason: "Keperluan keluarga",
      startDate: new Date("2026-11-20"), endDate: new Date("2026-11-22"), days: 3, takenThisYear: 0 } });
  }
}
main().then(() => prisma.$disconnect());
