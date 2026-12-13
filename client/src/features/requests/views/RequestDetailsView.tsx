
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Archive,
  CheckCircle2,
  Clock3,
  FileText,
  Pencil,
} from "lucide-react";

import { useGetRequestQuery } from "../api/requests.api";
import { useGetRequestCatalogQuery } from "../api/request-catalog.api";
import { RequestItemCard } from "../components/RequestItemCard";
import { RequestEditor } from "../components/RequestEditor";
import { StatusBadge } from "../components/StatusBadge";
import { LinkedText } from "@/shared/ui/LinkedText";

import type { RequestStatus } from "../model/request.dto";

interface RequestDetailsViewProps {
  requestId: number;
}

const LIST_PATHS: Record<RequestStatus, string> = {
  active: "/store/page/1",
  undeclared: "/undeclared/page/1",
  archived: "/archived/page/1",
};

interface DetailFieldProps {
  label: string;
  value: string | number | null | undefined;
}

function DetailField({ label, value }: DetailFieldProps) {
  const displayValue =
    value === null ||
    value === undefined ||
    value === ""
      ? "—"
      : value;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-semibold text-slate-900">
        {displayValue}
      </p>
    </div>
  );
}

export function RequestDetailsView({
  requestId,
}: RequestDetailsViewProps) {
  const [isEditing, setIsEditing] = useState(false);

  const {
    data: request,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetRequestQuery(requestId);

  const { data: catalog } = useGetRequestCatalogQuery();

  if (isLoading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <p className="text-sm font-medium text-slate-500">
          Загружаем заявку #{requestId}...
        </p>
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50 p-6"
      >
        <p className="font-semibold text-rose-700">
          Не удалось загрузить заявку #{requestId}
        </p>

        <p className="mt-2 text-sm text-rose-600">
          Проверьте соединение с сервером.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Повторить
        </button>
      </div>
    );
  }

  const requestStatusMetadata =
    catalog?.request_statuses[request.status];

  const requestStatusLabel =
    requestStatusMetadata?.label ?? request.status;

  const departmentLabel =
    catalog?.departments[request.department]?.label ??
    request.department;

  const items = [...request.items].sort(
    (first, second) => first.id - second.id,
  );

  return (
    <section className="w-full min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={
            LIST_PATHS[request.status] ??
            "/store/page/1"
          }
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Вернуться к списку
        </Link>

        <div className="flex items-center gap-3">
          {isFetching && (
            <span className="text-xs font-medium text-blue-600">
              Обновление данных...
            </span>
          )}

          <button
            type="button"
            onClick={() =>
              setIsEditing((previous) => !previous)
            }
            aria-expanded={isEditing}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              isEditing
                ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                : "bg-slate-900 text-white hover:bg-slate-700"
            }`}
          >
            <Pencil className="h-4 w-4" />
            {isEditing
              ? "Закрыть черновик"
              : "Подготовить изменения"}
          </button>
        </div>
      </div>

      {isEditing && (
        <RequestEditor
          request={request}
          onClose={() => setIsEditing(false)}
        />
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="bg-gradient-to-b from-slate-50 to-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white">
              Заявка #{request.id}
            </span>

            <StatusBadge
              code={request.status}
              metadata={requestStatusMetadata}
            />

            <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700">
              {departmentLabel}
            </span>

            {request.is_edited && (
              <span className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold text-orange-700">
                Отредактирована
              </span>
            )}
          </div>

          <h1 className="mt-5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Заявка #{request.id}
          </h1>

          <p className="mt-2 text-sm font-medium text-slate-500">
            Создана: {request.created_at_formatted ?? "—"}
          </p>
        </div>

        <div className="grid gap-3 border-t border-slate-100 p-5 sm:grid-cols-2 sm:p-8 xl:grid-cols-4">
          <DetailField
            label="Создатель"
            value={request.created_by_user?.full_name}
          />

          <DetailField
            label="Телефон создателя"
            value={request.created_by_user?.number}
          />

          <DetailField
            label="Кто одобрил"
            value={request.approved_by_user?.full_name}
          />

          <DetailField
            label="Ответственный"
            value={
              request.status === "archived"
                ? (
                    request.assigned_to_at_archive_user
                      ?.full_name ??
                    request.assigned_to_user?.full_name
                  )
                : request.assigned_to_user?.full_name
            }
          />

          <DetailField
            label="Дата создания"
            value={request.created_at_formatted}
          />

          <DetailField
            label="Последнее обновление"
            value={request.updated_at_formatted}
          />

          <DetailField
            label="Дата одобрения"
            value={request.approved_at_formatted}
          />

          <DetailField
            label="Дата архивирования"
            value={request.archived_at_formatted}
          />

          {request.status === "archived" && (
            <>
              <DetailField
                label="Кто архивировал"
                value={request.archived_by_user?.full_name}
              />

              <DetailField
                label="Дата закрытия"
                value={request.closed_at_formatted}
              />
            </>
          )}
        </div>

        {request.comment?.trim() && (
          <div className="border-t border-slate-100 p-5 sm:p-8">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />

              <h2 className="font-bold text-slate-900">
                Цель покупки
              </h2>
            </div>

            <LinkedText
              text={request.comment}
              className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-5 text-sm leading-7 text-slate-800"
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">
            Позиции заявки
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Всего позиций: {request.items_count}
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
          {request.status === "archived" ? (
            <Archive className="h-4 w-4" />
          ) : request.status === "active" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Clock3 className="h-4 w-4" />
          )}

          {requestStatusLabel}
        </div>
      </div>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item, index) => (
            <RequestItemCard
              key={item.id}
              item={item}
              index={index}
              statusMetadata={
                catalog?.item_statuses[item.work_status]
              }
              statuses={catalog?.item_statuses}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
          Позиции заявки отсутствуют
        </div>
      )}
    </section>
  );
}

