"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  Database,
  Network,
  Link2,
  BarChart3,
  SlidersHorizontal,
  Lightbulb,
  FileText,
  Info,
  ShoppingBasket,
} from "lucide-react";

const groups = [
  {
    label: "Analisis",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Upload Dataset", href: "/upload", icon: Upload },
      { name: "Preprocessing", href: "/preprocessing", icon: Database },
      { name: "FP-Growth Analysis", href: "/fp-growth", icon: Network },
      { name: "Association Rules", href: "/rules", icon: Link2 },
    ],
  },
  {
    label: "Wawasan",
    items: [
      { name: "Visualisasi", href: "/visualization", icon: BarChart3 },
      { name: "Perbandingan Parameter", href: "/comparison", icon: SlidersHorizontal },
      { name: "Rekomendasi", href: "/recommendations", icon: Lightbulb },
    ],
  },
  {
    label: "Lainnya",
    items: [
      { name: "Laporan", href: "/reports", icon: FileText },
      { name: "Tentang", href: "/about", icon: Info },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="sticky top-0 h-screen w-72 shrink-0 flex flex-col text-slate-300 overflow-y-auto"
      style={{ background: "linear-gradient(180deg, #211e44 0%, #14132b 60%, #0f0e22 100%)" }}
    >
      {/* Brand */}
      <div className="px-6 pt-7 pb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg"
            style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)" }}
          >
            <ShoppingBasket size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white leading-none">MBAS</h1>
            <p className="text-[11px] text-slate-400 mt-1">Market Basket Analysis</p>
          </div>
        </div>
      </div>

      {/* Navigasi */}
      <nav className="flex-1 px-4 space-y-6">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-slate-500">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-white/10 text-white font-semibold"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-violet-400" />
                    )}
                    <Icon
                      size={18}
                      className={active ? "text-violet-300" : "text-slate-500"}
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4">
        <div className="rounded-xl bg-white/5 px-4 py-3 text-xs text-slate-400">
          <div className="font-semibold text-slate-200">FP-Growth Engine</div>
          <div className="mt-0.5">Next.js · FastAPI · mlxtend</div>
        </div>
      </div>
    </aside>
  );
}
