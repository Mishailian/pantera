"use client";

import { usePathname } from "next/navigation";
import { NotificationCenter } from "@/features/notifications/components/NotificationCenter";

const SECTION_TITLES: Record<string, string> = {
  profile: "Профиль",
  "profile-history": "Мои заявки",
  store: "Подписанные заявки",
  undeclared: "Без подписи",
  archived: "Архив",
  users: "Пользователи",
  addPost: "Создание заявки",
  tagList: "Управление тегами",
};

export function DashboardHeader() {
  const pathname = usePathname();
  const section = pathname.split("/").filter(Boolean)[0];

  const title = section ? (SECTION_TITLES[section] ?? "Pantera") : "Главная";

  return (
    <header className="flex min-h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Текущий раздел
        </p>

        <h1 className="mt-1 text-xl font-bold text-slate-900">{title}</h1>
      </div>

      {/* Вот сюда ставим центр уведомлений */}
      <div className="flex items-center gap-3">
        <NotificationCenter />
      </div>
    </header>
  );
}
