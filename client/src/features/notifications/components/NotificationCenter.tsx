"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  MessageCircle,
  UserRoundPlus,
  ShieldCheck,
  Info,
  X,
} from "lucide-react";

import type {
  Notification,
  NotificationCategory,
} from "../model/notification.types";

interface NotificationCenterProps {
  notifications?: Notification[];
}

const CATEGORY_ICONS = {
  request: CheckCircle2,
  message: MessageCircle,
  assignment: UserRoundPlus,
  role_request: ShieldCheck,
  system: Info,
} satisfies Record<NotificationCategory, typeof Bell>;

function getSafeHref(href: string | null): string | null {
  if (
    !href ||
    !href.startsWith("/") ||
    href.startsWith("//") ||
    href.includes("\\")
  ) {
    return null;
  }

  return href;
}

export function NotificationCenter({
  notifications = [],
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => notification.read_at === null,
  ).length;

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Открыть центр уведомлений"
        aria-expanded={open}
        aria-controls="pantera-notification-panel"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
      >
        <Bell className="h-5 w-5" />

        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Закрыть уведомления"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <section
            id="pantera-notification-panel"
            aria-label="Центр уведомлений"
            className="absolute right-0 top-full z-50 mt-3 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Уведомления
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Непрочитанных: {unreadCount}
                </p>
              </div>

              <button
                type="button"
                aria-label="Закрыть"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[440px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-12 text-center">
                  <Bell className="mb-4 h-10 w-10 text-slate-300" />

                  <p className="font-semibold text-slate-700">
                    Пока нет уведомлений
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    Здесь появятся события по вашим заявкам и перепискам.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notifications.map((notification) => {
                    const Icon = CATEGORY_ICONS[notification.category] ?? Info;

                    const unread = notification.read_at === null;

                    const href = getSafeHref(notification.href);

                    const content = (
                      <div
                        className={`flex gap-3 px-5 py-4 ${
                          unread ? "bg-indigo-50/40" : ""
                        }`}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm [118;1:3ufont-bold text-slate-900">
                            {notification.title}
                          </p>

                          {notification.body && (
                            <p className="mt-1 whitespace-pre-wrap break-words text-xs text-slate-500">
                              {notification.body}
                            </p>
                          )}

                          <time
                            dateTime={notification.created_at}
                            className="mt-2 block text-xs text-slate-400"
                          >
                            {notification.created_at}
                          </time>
                        </div>

                        {unread && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                        )}
                      </div>
                    );

                    return href ? (
                      <Link
                        key={notification.id}
                        href={href}
                        onClick={() => setOpen(false)}
                        className="block transition hover:bg-slate-50"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div key={notification.id}>{content}</div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
