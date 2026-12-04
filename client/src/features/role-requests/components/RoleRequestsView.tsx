"use client";

import { useState } from "react";
import {
  Check,
  Clock3,
  RefreshCcw,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";

import {
  useGetPendingRoleRequestsQuery,
  useReviewRoleRequestMutation,
  type RoleRequestDTO,
  type ReviewAction,
} from "../api/role-requests.api";

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;

    if (
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string"
    ) {
      return data.error;
    }
  }

  return "Не удалось выполнить операцию";
}

function RoleRequestCard({ item }: { item: RoleRequestDTO }) {
  const [review, { isLoading }] = useReviewRoleRequestMutation();
  const [error, setError] = useState("");

  async function handleReview(action: ReviewAction) {
    if (isLoading) return;

    const verb = action === "approve" ? "одобрить" : "отклонить";

    if (
      !window.confirm(
        `Вы действительно хотите ${verb} запрос пользователя ${
          item.user?.full_name ?? `#${item.user_id}`
        }?`,
      )
    ) {
      return;
    }

    setError("");

    try {
      await review({
        requestId: item.id,
        action,
      }).unwrap();
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  const isRegistration = item.request_type === "registration";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              isRegistration
                ? "bg-indigo-50 text-indigo-600"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isRegistration ? (
              <UserPlus className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-base font-bold text-slate-900">
              {item.user?.full_name ?? `Пользователь #${item.user_id}`}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {item.user?.number || "Номер не указан"}
            </p>

            <span className="mt-3 inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
              {isRegistration ? "Регистрация аккаунта" : "Смена роли"}
            </span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-400">Запрос #{item.id}</p>

          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-slate-500">
            <Clock3 className="h-3.5 w-3.5" />
            {item.created_at_formatted || item.created_at || "Дата неизвестна"}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Запрашиваемая роль
        </p>

        <p className="mt-2 break-words font-bold text-slate-900">
          {item.requested_role}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => handleReview("approve")}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          {isLoading ? "Обработка..." : "Одобрить"}
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => handleReview("reject")}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
          Отклонить
        </button>
      </div>
    </article>
  );
}

export function RoleRequestsView() {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetPendingRoleRequestsQuery();

  const requests = data ?? [];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-indigo-600" />

            <h1 className="text-2xl font-black text-slate-900">
              Согласование аккаунтов
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Регистрации и смены ролей, ожидающие вашего решения.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 disabled:opacity-50"
        >
          <RefreshCcw className="h-4 w-4" />
          Обновить
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          Загружаем заявки...
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700"
        >
          <p className="font-bold">Не удалось загрузить список согласований.</p>
          <p className="mt-2 text-sm">{getErrorMessage(error)}</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Check className="mx-auto h-10 w-10 text-emerald-600" />

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Все запросы обработаны
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Сейчас нет заявок, ожидающих вашего решения.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm font-semibold text-slate-600">
            Ожидают решения: {requests.length}
          </p>

          <div className="grid gap-4 xl:grid-cols-2">
            {requests.map((item) => (
              <RoleRequestCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
