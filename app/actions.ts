"use server";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { takenDays } from "@/lib/leave";
import { createSession, currentSlot, getSession, requireRole, sp } from "@/lib/auth";
import { OTHER, DEFAULT_PASSWORD } from "@/lib/constants";

export async function login(_: string | null, fd: FormData) {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(String(fd.get("password") || ""), user.password)))
    return "Email atau kata sandi salah.";
  const slot = await createSession(user.id);
  redirect(`/${slot}/dashboard`);
}

export async function logout() {
  cookies().delete(`session_${currentSlot()}`);
  redirect("/login");
}

async function readLeave(fd: FormData, hasFile: boolean): Promise<{ error?: string; data?: any }> {
  const s = (k: string) => String(fd.get(k) || "").trim();
  const start = new Date(s("startDate"));
  const end = new Date(s("endDate"));
  const reason = s("reason"), address = s("address"), phone = s("phone");
  const company = s("company") === OTHER ? s("companyOther") : s("company");
  const division = s("division");
  if (!company || !division) return { error: "PT dan divisi wajib diisi." };
  if (isNaN(+start) || isNaN(+end) || end < start) return { error: "Tanggal selesai tidak boleh sebelum tanggal mulai." };
  if (!reason || !address || !phone) return { error: "Alasan, alamat, dan nomor HP wajib diisi." };
  const att: { attachmentName?: string; attachmentPath?: string } = {};
  const file = fd.get("file") as File | null;
  if (file && file.size > 0) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["jpg", "jpeg", "png", "pdf"].includes(ext)) return { error: "Format lampiran harus jpg, jpeg, png, atau pdf." };
    if (file.size > 3 * 1024 * 1024) return { error: "Ukuran lampiran maksimal 3 MB." };
    const dir = join(process.cwd(), "uploads");
    await mkdir(dir, { recursive: true });
    att.attachmentPath = `${randomUUID()}.${ext}`;
    await writeFile(join(dir, att.attachmentPath), Buffer.from(await file.arrayBuffer()));
    att.attachmentName = file.name;
  } else if (!hasFile) return { error: "Lampiran wajib diunggah (jpg, jpeg, png, atau pdf, maks. 3 MB)." };
  return { data: { company, division, leaveType: s("leaveType") || null, address, phone, reason,
    startDate: start, endDate: end, days: Math.round((+end - +start) / 86400000) + 1, ...att } };
}

export async function submitLeave(_: string | null, fd: FormData) {
  const user = await requireRole("TAD");
  const r = await readLeave(fd, false);
  if (r.error) return r.error;
  await prisma.leaveRequest.create({ data: { ...r.data, userId: user.id,
    takenThisYear: await takenDays(user.id, r.data.startDate.getFullYear()) } });
  revalidatePath("/", "layout");
  redirect(sp("/riwayat"));
}

export async function updateLeave(_: string | null, fd: FormData) {
  const user = await requireRole("TAD");
  const id = String(fd.get("id"));
  const req = await prisma.leaveRequest.findUnique({ where: { id } });
  if (!req || req.userId !== user.id || req.status !== "MENUNGGU_TL") return "Pengajuan ini tidak dapat diubah lagi.";
  const r = await readLeave(fd, !!req.attachmentPath);
  if (r.error) return r.error;
  await prisma.leaveRequest.update({ where: { id }, data: { ...r.data,
    takenThisYear: await takenDays(user.id, r.data.startDate.getFullYear()) } });
  revalidatePath("/", "layout");
  redirect(sp("/riwayat"));
}

export async function cancelLeave(fd: FormData) {
  const user = await requireRole("TAD");
  const id = String(fd.get("id"));
  const req = await prisma.leaveRequest.findUnique({ where: { id } });
  if (!req || req.userId !== user.id || !["MENUNGGU_TL", "MENUNGGU_MANAJER"].includes(req.status)) return;
  await prisma.leaveRequest.update({ where: { id }, data: { status: "DIBATALKAN" } });
  revalidatePath("/", "layout");
}

export async function decide(fd: FormData) {
  const user = await requireRole("TL", "MANAJER");
  const id = String(fd.get("id"));
  const approve = fd.get("decision") === "approve";
  const note = String(fd.get("note") || "").trim() || null;
  const req = await prisma.leaveRequest.findUnique({ where: { id } });
  if (!req) return;
  let ad = parseInt(String(fd.get("approvedDays") || ""), 10);
  if (isNaN(ad) || ad < 1 || ad > req.days) ad = req.days;
  const now = new Date();
  if (user.role === "TL" && req.status === "MENUNGGU_TL")
    await prisma.leaveRequest.update({ where: { id }, data: {
      status: approve ? "MENUNGGU_MANAJER" : "DITOLAK", tlNote: note, tlAt: now, approvedDays: approve ? ad : null } });
  if (user.role === "MANAJER" && req.status === "MENUNGGU_MANAJER")
    await prisma.leaveRequest.update({ where: { id }, data: {
      status: approve ? "DISETUJUI" : "DITOLAK", managerNote: note, managerAt: now, approvedDays: approve ? ad : null } });
  revalidatePath("/", "layout");
  revalidatePath("/", "layout");
}

export async function createUser(_: string | null, fd: FormData) {
  await requireRole("ADMIN");
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const nip = String(fd.get("nip") || "").trim() || null;
  const name = String(fd.get("name") || "").trim();
  const password = String(fd.get("password") || "") || DEFAULT_PASSWORD;
  if (!email || !name) return "Email dan nama wajib diisi.";
  if (password.length < 6) return "Kata sandi minimal 6 karakter.";
  if (await prisma.user.findUnique({ where: { email } })) return "Email sudah terdaftar.";
  if (nip && (await prisma.user.findUnique({ where: { nip } }))) return "NIP sudah terdaftar.";
  await prisma.user.create({ data: {
    email, nip, name, role: String(fd.get("role")), company: String(fd.get("company") || "") || null,
    password: await bcrypt.hash(password, 10) } });
  revalidatePath("/", "layout");
  return null;
}

export async function updateUser(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = String(fd.get("id"));
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const nip = String(fd.get("nip") || "").trim() || null;
  const name = String(fd.get("name") || "").trim();
  const password = String(fd.get("password") || "");
  const clash = await prisma.user.findFirst({ where: { NOT: { id }, OR: [{ email }, ...(nip ? [{ nip }] : [])] } });
  if (!email || !name || clash) redirect(sp(`/pengguna?edit=${id}&error=1`));
  await prisma.user.update({ where: { id }, data: {
    email, nip, name, company: String(fd.get("company") || "").trim() || null,
    role: id === admin.id ? "ADMIN" : String(fd.get("role")),
    ...(password.length >= 6 ? { password: await bcrypt.hash(password, 10) } : {}) } });
  revalidatePath("/", "layout");
  redirect(sp("/pengguna"));
}

export async function deleteUser(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = String(fd.get("id"));
  if (id === admin.id) return;
  await prisma.user.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function changePassword(_: string | null, fd: FormData) {
  const user = await getSession();
  if (!user) redirect("/login");
  const next = String(fd.get("next") || "");
  if (!(await bcrypt.compare(String(fd.get("current") || ""), user.password))) return "Kata sandi saat ini salah.";
  if (next.length < 6) return "Kata sandi baru minimal 6 karakter.";
  if (next !== String(fd.get("confirm") || "")) return "Konfirmasi kata sandi tidak sama.";
  await prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(next, 10) } });
  return "OK:Kata sandi berhasil diubah.";
}
