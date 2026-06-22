"use client";

import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/upload": "Upload Dataset",
  "/preprocessing": "Preprocessing",
  "/fp-growth": "FP-Growth Analysis",
  "/rules": "Association Rules",
  "/visualization": "Visualisasi",
  "/comparison": "Perbandingan Parameter",
  "/recommendations": "Rekomendasi",
  "/reports": "Laporan",
  "/about": "Tentang",
};

export default function Navbar() {
  const pathname = usePathname();
  const title = TITLES[pathname] ?? "MBAS";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="px-6 md:px-10 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span>MBAS</span>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-700">{title}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Sistem Aktif
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
