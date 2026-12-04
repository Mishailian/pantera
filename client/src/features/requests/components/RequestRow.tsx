import Link from "next/link";
import {
  Archive,
  Check,
  Eye,
  RotateCcw,
  Trash2,
  UserRound,
} from "lucide-react";

import type {
  RequestStatus,
  RequestSummary,
  RequestUserSummary,
} from "../model/request-summary.types";

const STATUS_CONFIG: Record<
  RequestStatus,
  {
    label: string;
    className: string;
    dotClass: string;
  }
> = {
  undeclared: {
    label: "Без подписи",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
  },

  active: {
    label: "В работе",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },

  archived: {
    label: "Завершена",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
};

function getRequestHref(request: RequestSummary): string {
  switch (request.status) {
    case "undeclared":
      return `/undeclared/${request.id}`;

    case "archived":
      return `/archived/${request.id}`;

    default:
      return `/store/${request.id}`;
  }
}

function getUserName(user?: RequestUserSummary | null): string {
  return user?.full_name || user?.number || "Не указан";
}

function getAssignedUsers(request: RequestSummary): RequestUserSummary[] {
  const users = new Map<string, RequestUserSummary>();

  function addUser(user?: RequestUserSummary | null) {
    if (!user) return;

    const key =
      user.id != null
        ? `id:${user.id}`
        : user.number
          ? `number:${user.number}`
          : user.full_name
            ? `name:${user.full_name}`
            : null;

    if (key) users.set(key, user);
  }

  addUser(request.assigned_to_user);

  for (const item of request.items ?? []) {
    addUser(item.assigned_to_user);
  }

  return [...users.values()];
}

function formatDate(request: RequestSummary) {
  if (request.created_at_formatted) {
    return request.created_at_formatted;
  }

  if (!request.created_at) return "—";

  const date = new Date(request.created_at);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

interface RequestRowProps {
  request: RequestSummary;

  // Показываем только действия, разрешённые сервером.
  allowedActions?: {
    sign?: boolean;
    archive?: boolean;
    restore?: boolean;
    delete?: boolean;
  };

  onSign?: (id: number) => void;
  onArchive?: (id: number) => void;
  onRestore?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export function RequestRow({
  request,
  allowedActions,
  onSign,
  onArchive,
  onRestore,
  onDelete,
}: RequestRowProps) {
  const status = STATUS_CONFIG[request.status];
  const creator = request.created_by_user;

  const assignedUsers = getAssignedUsers(request);
  const primaryAssigned = assignedUsers[0];

  const itemsCount = request.items_count ?? request.items?.length ?? 0;

  return (
    <tr className="border-b border-slate-100 bg-white transition last:border-b-0 hover:bg-slate-50">
      <td className="whitespace-nowrap px-5 py-4">
        <span className="text-sm font-black text-slate-950">#{request.id}</span>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
        {formatDate(request)}
      </td>

      <td className="whitespace-nowrap px-5 py-4">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${status.className}`}
        >
          <span className={`h-2 w-2 rounded-full ${status.dotClass}`} />
          {status.label}
        </span>
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <UserRound className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {getUserName(creator)}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-400">
              {creator?.number || "Телефон не указан"}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4 text-center">
        <span className="inline-flex min-w-9 justify-center rounded-lg bg-slate-100 px-2.5 py-1.5 text-sm font-bold text-slate-700">
          {itemsCount}
        </span>
      </td>

      <td className="px-5 py-4">
        {primaryAssigned ? (
          <div>
            [118;1:3u{" "}
            <p className="text-sm font-bold text-slate-800">
              {getUserName(primaryAssigned)}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {assignedUsers.length > 1
                ? `Ещё ${assignedUsers.length - 1}`
                : primaryAssigned.number || "Назначен"}
            </p>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Не назначен</span>
        )}
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-2">
          <Link
            href={getRequestHref(request)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-bold text-white transition hover:bg-slate-700"
          >
            <Eye className="h-4 w-4" />
            Открыть
          </Link>

          {allowedActions?.sign && onSign && (
            <button
              type="button"
              title="Подписать заявку"
              aria-label="Подписать заявку"
              onClick={() => onSign(request.id)}
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-700 hover:bg-emerald-100"
            >
              <Check className="h-4 w-4" />
            </button>
          )}

          {allowedActions?.archive && onArchive && (
            <button
              type="button"
              title="Архивировать заявку"
              aria-label="Архивировать заявку"
              onClick={() => onArchive(request.id)}
              className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-700 hover:bg-blue-100"
            >
              <Archive className="h-4 w-4" />
            </button>
          )}

          {allowedActions?.restore && onRestore && (
            <button
              type="button"
              title="Восстановить заявку"
              aria-label="Восстановить заявку"
              onClick={() => onRestore(request.id)}
              className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-violet-700 hover:bg-violet-100"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          {allowedActions?.delete && onDelete && (
            <button
              type="button"
              title="Удалить заявку"
              aria-label="Удалить заявку"
              onClick={() => onDelete(request.id)}
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-600 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
