"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Clock3,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { useGetRequestsQuery } from "../api/requests.api";
import { RequestRow } from "../components/RequestRow";
import { Pagination } from "../components/Pagination";

import type { RequestStatus } from "../model/request.dto";

interface RequestsViewProps {
  page: number;
  status: RequestStatus;
}

const CONFIG = {
  active: {
    title: "Подписанные заявки",
    description: "Заявки, принятые в работу",
    path: "/store",
    icon: CheckCircle2,
    badge: "border-blue-200 bg-blue-50 text-blue-700",
  },
  undeclared: {
    title: "Заявки без подписи",
    description: "Ожидают проверки и подписания",
    path: "/undeclared",
    icon: Clock3,
    badge: "border-amber-200 bg-amber-50 text-amber-700",
  },
  archived: {
    title: "Завершённые заявки",
    description: "История выполненных и закрытых заявок",
    path: "/archived",
    icon: Archive,
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
} as const;

type SearchField = "created_by" | "assigned_to" | "request_id";

export function RequestsView({ page, status }: RequestsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const config = CONFIG[status];
  const Icon = config.icon;

  const urlSearch = searchParams.get("search") ?? "";
  const urlField = searchParams.get("field");
  const urlSort = searchParams.get("sort");
  const urlAssignee = searchParams.get("assigned_to_id") ?? "";

  const searchField: SearchField =
    urlField === "assigned_to" || urlField === "request_id"
      ? urlField
      : "created_by";

  const sort = urlSort === "asc" ? "asc" : "desc";

  const assignedToId =
    /^[1-9]\d*$/.test(urlAssignee) && Number.isSafeInteger(Number(urlAssignee))
      ? Number(urlAssignee)
      : undefined;

  const [searchInput, setSearchInput] = useState(urlSearch);

  // Синхронизация поля при Back/Forward и переходах по URL.
  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  const buildUrl = (
    targetPage: number,
    changes: Record<string, string | null> = {},
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const query = params.toString();

    return `${config.path}/page/${targetPage}${query ? `?${query}` : ""}`;
  };

  function updateFilter(key: string, value: string) {
    router.replace(buildUrl(1, { [key]: value || null }), { scroll: false });
  }

  // Делаем запрос только после паузы при вводе.
  useEffect(() => {
    if (searchInput.trim() === urlSearch) return;

    const timer = setTimeout(() => {
      const current = new URLSearchParams(window.location.search);
      const value = searchInput.trim();

      if (value) current.set("search", value);
      else current.delete("search");

      const query = current.toString();

      router.replace(`${config.path}/page/1${query ? `?${query}` : ""}`, {
        scroll: false,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, router, config.path]);

  const { data, isLoading, isFetching, isError } = useGetRequestsQuery({
    page,
    status,
    per_page: 15,
    sort,
    department: "supply",
    assigned_to_id: assignedToId,
    search: urlSearch.trim() || undefined,
    search_field: searchField,
  });

  const requests = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(data?.pages ?? 1, 1);

  const tabs: RequestStatus[] = ["active", "undeclared", "archived"];

  return (
    <div className="w-full min-w-0 space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <nav
          aria-label="Разделы заявок"
          className="grid grid-cols-3 gap-2 border-b border-slate-200 bg-slate-50 p-3"
        >
          {tabs.map((tab) => {
            const active = tab === status;

            return (
              <Link
                key={tab}
                href={`${CONFIG[tab].path}/page/1`}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center justify-center rounded-xl px-2 text-center text-sm font-bold transition ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-500 hover:bg-white hover:text-slate-900"
                }`}
              >
                {tab === "active"
                  ? "Подписанные"
                  : tab === "undeclared"
                    ? "Без подписи"
                    : "Завершённые"}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-5 px-5 py-6 sm:px-7">
          <div className="flex min-w-0 items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${config.badge}`}
            >
              <Icon className="h-6 w-6" />
            </div>

            <div>
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${config.badge}`}
              >
                {status === "active"
                  ? "Активные"
                  : status === "undeclared"
                    ? "Ожидают подписи"
                    : "Архив"}
              </span>

              <h2 className="mt-3 text-2xl font-black text-slate-950">
                {config.title}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {config.description}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
              <p className="text-xs text-slate-500">Всего</p>
              <p className="text-2xl font-black">{total}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
              <p className="text-xs text-slate-500">На странице</p>
              <p className="text-2xl font-black">{requests.length}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 border-t border-slate-100 bg-slate-50/70 p-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-2">
            <span className="text-xs font-bold text-slate-500">
              Ответственный (ID)
            </span>
            <input
              type="number"
              min={1}
              value={urlAssignee}
              onChange={(event) =>
                updateFilter("assigned_to_id", event.target.value)
              }
              placeholder="Все ответственные"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-400"
            />
          </label>

          <label className="space-y-2">
            <span className="text-xs font-bold text-slate-500">Искать по</span>
            <select
              value={searchField}
              onChange={(event) => updateFilter("field", event.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-400"
            >
              <option value="created_by">Создателю</option>
              <option value="assigned_to">Ответственному</option>
              <option value="request_id">Номеру заявки</option>
            </select>
          </label>

          <label className="relative space-y-2">
            <span className="text-xs font-bold text-slate-500">Поиск</span>

            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Имя, телефон или № заявки"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-4 pr-11 text-sm outline-none focus:border-blue-400"
            />

            <Search className="pointer-events-none absolute bottom-3.5 right-4 h-5 w-5 text-slate-400" />
          </label>

          <label className="space-y-2">
            <span className="text-xs font-bold text-slate-500">Сортировка</span>

            <select
              value={sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-400"
            >
              <option value="desc">Сначала новые</option>
              <option value="asc">Сначала старые</option>
            </select>
          </label>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-5 w-5 text-slate-400" />

            <div>
              <h3 className="font-bold">Список заявок</h3>
              <p className="text-xs text-slate-400">
                Показано: {requests.length}
              </p>
            </div>
          </div>

          {isFetching && (
            <span className="text-xs font-semibold text-blue-600">
              Обновление...
            </span>
          )}
        </header>

        {isLoading ? (
          <p className="py-16 text-center text-slate-500">
            Загружаем заявки...
          </p>
        ) : isError ? (
          <div role="alert" className="p-8 text-center text-rose-600">
            Не удалось загрузить заявки.
          </div>
        ) : requests.length === 0 ? (
          <div className="py-16 text-center">
            <Search className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-4 font-bold">Заявки не найдены</h3>
            <p className="mt-2 text-sm text-slate-500">
              Попробуйте изменить параметры поиска.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">№</th>
                  <th className="px-5 py-4">Дата</th>
                  <th className="px-5 py-4">Статус</th>
                  <th className="px-5 py-4">Создатель</th>
                  <th className="px-5 py-4 text-center">Позиций</th>
                  <th className="px-5 py-4">Ответственный</th>
                  <th className="px-5 py-4 text-right">Действия</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <RequestRow key={request.id} request={request} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && !isError && (
          <footer className="border-t border-slate-100 px-5 py-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              getHref={(nextPage) => buildUrl(nextPage)}
            />
          </footer>
        )}
      </section>
    </div>
  );
}
