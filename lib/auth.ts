import { SignJWT, jwtVerify } from "jose";
import { randomBytes } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

const key = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-ganti-di-produksi");

// Setiap login mendapat "slot" unik yang ada di URL (/<slot>/dashboard), sehingga tiap tab bisa memakai akun berbeda.
export const currentSlot = () => headers().get("x-slot") || "";
export const sp = (path: string) => `/${currentSlot()}${path}`;

export async function createSession(id: string) {
  const slot = randomBytes(4).toString("hex");
  const token = await new SignJWT({ id }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("8h").sign(key);
  cookies().set(`session_${slot}`, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return slot;
}

export async function getSession(slot: string = currentSlot()) {
  const token = cookies().get(`session_${slot}`)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    return await prisma.user.findUnique({ where: { id: payload.id as string } });
  } catch { return null; }
}

export async function requireRole(...roles: string[]) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (roles.length && !roles.includes(user.role)) redirect(sp("/dashboard"));
  return user;
}
