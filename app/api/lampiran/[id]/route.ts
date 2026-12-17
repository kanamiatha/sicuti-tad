import { readFile } from "fs/promises";
import { basename, join } from "path";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const types: Record<string, string> = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" };

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getSession(new URL(req.url).searchParams.get("s") ?? "");
  if (!user) return new Response("Unauthorized", { status: 401 });
  const r = await prisma.leaveRequest.findUnique({ where: { id: params.id } });
  if (!r?.attachmentPath) return new Response("Tidak ditemukan", { status: 404 });
  if (user.role === "ADMIN" || (user.role === "TAD" && r.userId !== user.id)) return new Response("Forbidden", { status: 403 });
  try {
    const buf = await readFile(join(process.cwd(), "uploads", basename(r.attachmentPath)));
    const ext = r.attachmentPath.split(".").pop() || "";
    return new Response(new Uint8Array(buf), { headers: {
      "Content-Type": types[ext] ?? "application/octet-stream",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(r.attachmentName ?? "lampiran")}` } });
  } catch { return new Response("File hilang", { status: 404 }); }
}
