"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

// Memperbarui data halaman otomatis (tanpa refresh manual), kecuali di halaman berisi formulir isian panjang.
export function AutoRefresh({ every = 5000 }: { every?: number }) {
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (/\/(ajuan|edit|pengaturan)/.test(path)) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, every);
    return () => clearInterval(t);
  }, [path, every, router]);
  return null;
}
