"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileCheck,
  BookOpen,
  Receipt,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/auditoria", label: "Auditoría", icon: FileCheck },
  { href: "/libro-iva-compras", label: "Libro IVA Compras", icon: BookOpen },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col shadow-xl"
      style={{ background: "var(--sidebar-bg)" }}
    >
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
          <Receipt className="h-5 w-5 text-white" aria-hidden />
        </div>
        <span className="text-lg font-semibold tracking-tight text-white">
          Auditor Fiscal IA
        </span>
      </div>
      <nav className="flex-1 space-y-0.5 p-4" aria-label="Navegación principal">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-white/15 text-white shadow-inner"
                  : "text-[var(--sidebar-foreground)]/90 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-5 w-5 shrink-0 opacity-95" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <p className="text-xs text-[var(--sidebar-foreground)]/70">
          PyMEs y contadores · Argentina
        </p>
      </div>
    </aside>
  );
}
