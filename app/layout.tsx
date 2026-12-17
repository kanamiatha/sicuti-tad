import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
export const metadata: Metadata = { title: "SICUTI TAD • PLN ULP Ampera", description: "Sistem Informasi Pengajuan dan Monitoring Cuti TAD" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body className={`${font.variable} font-sans`}>{children}</body></html>;
}
