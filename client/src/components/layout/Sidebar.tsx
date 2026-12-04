"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { RoleRequestsNavBadge } from "@/features/role-requests/components/RoleRequestsNavBadge";

import { NAVIGATION } from "@/shared/config/navigation";
import { Logo } from "./Logo";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
      <Link
        href="/profile"
        aria-label="На главную Пантеры"
        className="mb-8 block px-2"
      >
        <Logo />
      </Link>

      <nav
        aria-label="Основная навигация"
        className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pr-1"
      >
        {NAVIGATION.map((item) => {
          const basePath = item.href.replace(/\/page\/\d+$/, "");

          const active =
            pathname === item.href ||
            pathname === basePath ||
            pathname.startsWith(`${basePath}/`);

          const className = [
            "group relative flex w-full items-center justify-between gap-3",
            "rounded-xl px-4 py-3 text-left",
            "text-sm font-semibold transition-colors",
            active
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100",
          ].join(" ");

          if (!item.ready) {
            return (
              <span
                key={item.href}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-slate-400"
                title="Раздел ещё переносится"
              >
                <span className="truncate">{item.label}</span>
                <span className="shrink-0 text-[10px]">Скоро</span>
              </span>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={className}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-indigo-400" />
              )}

              <span className="min-w-0 flex-1 truncate">{item.label}</span>

              {item.href === "/role-requests" && <RoleRequestsNavBadge />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 pt-4">
        <p className="px-4 text-xs text-slate-400">Pantera 2.0</p>
      </div>
    </aside>
  );
}
