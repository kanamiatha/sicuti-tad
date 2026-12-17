import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
const key = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-ganti-di-produksi");

export async function middleware(req: NextRequest) {
  const seg = req.nextUrl.pathname.split("/")[1] ?? "";
  const h = new Headers(req.headers);
  h.delete("x-slot");
  if (seg === "") return NextResponse.redirect(new URL("/login", req.url));
  if (seg === "login" || seg === "api") return NextResponse.next({ request: { headers: h } });
  const token = req.cookies.get(`session_${seg}`)?.value;
  let ok = false;
  if (/^[a-f0-9]{8}$/.test(seg) && token) { try { await jwtVerify(token, key); ok = true; } catch {} }
  if (!ok) return NextResponse.redirect(new URL("/login", req.url));
  h.set("x-slot", seg);
  return NextResponse.next({ request: { headers: h } });
}
export const config = { matcher: ["/((?!_next|favicon.ico).*)"] };
