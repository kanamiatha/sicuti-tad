import { prisma } from "./prisma";
export async function takenDays(userId: string, year: number) {
  const rows = await prisma.leaveRequest.findMany({
    where: { userId, status: "DISETUJUI", startDate: { gte: new Date(`${year}-01-01`), lt: new Date(`${year + 1}-01-01`) } },
    select: { days: true, approvedDays: true },
  });
  return rows.reduce((s, r) => s + (r.approvedDays ?? r.days), 0);
}
