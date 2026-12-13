
"use client";

import { CalendarDays, UserRound } from "lucide-react";

import type { RequestItemDTO } from "../model/request.dto";
import type { StatusMeta } from "../api/request-catalog.api";

import { LinkedText } from "@/shared/ui/LinkedText";

import { StatusBadge } from "./StatusBadge";
import { StatusSelect } from "./StatusSelect";

interface RequestItemCardProps {
  item: RequestItemDTO;
  index: number;
  statusMetadata?: StatusMeta;
  statuses?: Record<string, StatusMeta>;
}

function formatDeadline(value: string | null): string {
  if (!value) {
    return "Не указан";
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return value;
  }

  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function RequestItemCard({
  item,
  index,
  statusMetadata,
  statuses,
}: RequestItemCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Позиция №{index + 1}
        </span>

        <StatusBadge
          code={item.work_status}
          metadata={statusMetadata}
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="min-w-0 xl:col-span-2">
          <p className="text-xs font-semibold uppercase text-slate-400">
            Наименование
          </p>

          <LinkedText
            text={item.name}
            className="mt-2 font-bold text-slate-900"
          />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">
            Количество
          </p>

          <p className="mt-2 text-sm font-bold text-slate-900">
            {item.quantity} {item.unit}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">
            Срок выполнения
          </p>

          <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            {formatDeadline(item.deadline)}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
        <UserRound className="h-4 w-4" />

        <span className="text-slate-400">
          Исполнитель:
        </span>

        <span className="font-semibold">
          {item.assigned_to_user?.full_name || "Не назначен"}
        </span>
      </div>

      {item.description?.trim() && (
        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">
            Комментарий к позиции
          </p>

          <LinkedText
            text={item.description}
            className="mt-2 text-sm leading-6 text-slate-700"
          />
        </div>
      )}

      {statuses && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Управление статусом
          </p>

          <StatusSelect
            key={item.id}
            itemId={item.id}
            requestId={item.request_id}
            value={item.work_status}
            statuses={statuses}
          />
        </div>
      )}
    </article>
  );
}

