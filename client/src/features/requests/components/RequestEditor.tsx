"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, RotateCcw, Save } from "lucide-react";

import { useGetCurrentUserQuery } from "@/features/users/api/users.api";

import type { RequestDTO, RequestItemDTO } from "../model/request.dto";

interface EditableItem {
  id: number;
  name: string;
  unit: string;
  quantity: string;
  deadline: string;
  description: string;
}

interface RequestDraft {
  version: 1;
  sourceUpdatedAt: string | null;
  comment: string;
  items: EditableItem[];
}

interface RequestEditorProps {
  request: RequestDTO;
  onClose: () => void;
}

function createDraft(request: RequestDTO): RequestDraft {
  return {
    version: 1,
    sourceUpdatedAt: request.updated_at,
    comment: request.comment ?? "",
    items: [...request.items]
      .sort((a, b) => a.id - b.id)
      .map((item: RequestItemDTO) => ({
        id: item.id,
        name: item.name ?? "",
        unit: item.unit ?? "",
        quantity: String(item.quantity),
        deadline: item.deadline ?? "",
        description: item.description ?? "",
      })),
  };
}

function isDraft(value: unknown): value is RequestDraft {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const draft = value as Record<string, unknown>;

  return (
    draft.version === 1 &&
    typeof draft.comment === "string" &&
    Array.isArray(draft.items) &&
    draft.items.every((item: unknown) => {
      if (typeof item !== "object" || item === null) {
        return false;
      }

      const data = item as Record<string, unknown>;

      return (
        typeof data.id === "number" &&
        typeof data.name === "string" &&
        typeof data.unit === "string" &&
        typeof data.quantity === "string" &&
        typeof data.deadline === "string" &&
        typeof data.description === "string"
      );
    })
  );
}

function validateDraft(draft: RequestDraft): string | null {
  for (const [index, item] of draft.items.entries()) {
    if (!item.name.trim()) {
      return `Позиция №${index + 1}: укажите наименование.`;
    }

    if (!item.unit.trim()) {
      return `Позиция №${index + 1}: укажите единицу измерения.`;
    }

    const quantity = item.quantity.trim();

    if (!/^\d+(?:\.\d{1,3})?$/.test(quantity) || Number(quantity) <= 0) {
      return `Позиция №${index + 1}: количество должно быть больше нуля, максимум 3 знака после точки.`;
    }
  }

  return null;
}

export function RequestEditor({ request, onClose }: RequestEditorProps) {
  const {
    data: user,
    isLoading: isUserLoading,
    isError: isUserError,
  } = useGetCurrentUserQuery();

  const userId = user?.id;
  const storageKey =
    userId !== undefined
      ? `pantera:draft:v1:user:${userId}:request:${request.id}`
      : null;

  const [draft, setDraft] = useState<RequestDraft | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    if (!storageKey) return;

    const initial = createDraft(request);
    let next = initial;
    let foundSavedDraft = false;

    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (isDraft(parsed)) {
          // Не подменяем текущие позиции чужими или
          // устаревшими идентификаторами.
          const currentIds = new Set(request.items.map((item) => item.id));

          const savedIds = new Set(parsed.items.map((item) => item.id));

          if (
            currentIds.size === savedIds.size &&
            [...currentIds].every((id) => savedIds.has(id))
          ) {
            next = parsed;
            foundSavedDraft = true;
          }
        }
      }
    } catch {
      setStorageError(true);
    }

    setDraft(next);
    setRestored(foundSavedDraft);
    setLoadedKey(storageKey);
    setValidationError(null);
  }, [storageKey, request.id]);

  function updateDraft(next: RequestDraft) {
    setDraft(next);
    setValidationError(null);

    if (!storageKey) return;

    try {
      // Сохраняем непосредственно при изменении поля.
      // Даже быстрый F5 не ждёт debounce-таймер.
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  function changeItem(
    itemId: number,
    field: keyof Omit<EditableItem, "id">,
    value: string,
  ) {
    if (!draft) return;

    updateDraft({
      ...draft,
      items: draft.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item,
      ),
    });
  }

  function discardDraft() {
    if (!storageKey) return;

    if (!window.confirm("Удалить локальный черновик изменений?")) {
      return;
    }

    try {
      localStorage.removeItem(storageKey);
      setStorageError(false);
    } catch {
      setStorageError(true);
      return;
    }

    setDraft(createDraft(request));
    setRestored(false);
    setValidationError(null);
  }

  function checkDraft() {
    if (!draft) return;

    const error = validateDraft(draft);

    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(
      "Поля проверены. Отправка на Flask будет подключена следующим этапом. Черновик сохранён локально.",
    );
  }

  if (isUserLoading || !storageKey || loadedKey !== storageKey || !draft) {
    return (
      <div className="rounded-2xl border p-6 text-slate-500">
        {isUserError
          ? "Не удалось определить пользователя. Редактирование недоступно."
          : "Подготавливаем редактор..."}
      </div>
    );
  }

  const sourceChanged = draft.sourceUpdatedAt !== request.updated_at;

  return (
    <section className="space-y-5 rounded-2xl border border-indigo-200 bg-indigo-50/30 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Редактирование заявки #{request.id}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Изменения автоматически сохраняются в этом браузере.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold"
        >
          Закрыть редактор
        </button>
      </div>

      {restored && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
          <Check className="h-4 w-4 shrink-0" />
          Локальный черновик восстановлен.
        </div>
      )}

      {sourceChanged && (
        <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          Заявка изменилась на сервере после создания черновика. Перед будущим
          сохранением потребуется проверить конфликт изменений.
        </div>
      )}

      {storageError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          Браузер не смог сохранить черновик. Не обновляйте страницу, пока не
          скопируете введённые данные.
        </div>
      )}

      <label className="block">
        <span className="mb-2 block text-sm font-bold text-slate-700">
          Цель покупки
        </span>

        <textarea
          rows={4}
          value={draft.comment}
          onChange={(event) =>
            updateDraft({
              ...draft,
              comment: event.target.value,
            })
          }
          className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm outline-none focus:border-indigo-500"
          placeholder="Опишите цель покупки"
        />
      </label>

      <div className="space-y-4">
        <h3 className="text-lg font-bold">Позиции заявки</h3>

        {draft.items.map((item, index) => (
          <div
            key={item.id}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-bold uppercase text-slate-400">
              Позиция №{index + 1}
            </p>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label className="xl:col-span-2">
                <span className="mb-2 block text-xs font-bold text-slate-500">
                  Наименование
                </span>
                <textarea
                  rows={2}
                  value={item.name}
                  onChange={(event) =>
                    changeItem(item.id, "name", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold text-slate-500">
                  Единица измерения
                </span>
                <input
                  value={item.unit}
                  onChange={(event) =>
                    changeItem(item.id, "unit", event.target.value)
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold text-slate-500">
                  Количество
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={item.quantity}
                  onChange={(event) =>
                    changeItem(item.id, "quantity", event.target.value)
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold text-slate-500">
                  Планируемый срок
                </span>
                <input
                  type="date"
                  value={item.deadline}
                  onChange={(event) =>
                    changeItem(item.id, "deadline", event.target.value)
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </label>

              <label className="md:col-span-2 xl:col-span-3">
                <span className="mb-2 block text-xs font-bold text-slate-500">
                  Комментарий к позиции
                </span>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(event) =>
                    changeItem(item.id, "description", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      {validationError && (
        <p
          role="status"
          className="rounded-xl bg-white p-3 text-sm text-slate-700"
        >
          {validationError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-indigo-100 pt-4">
        <button
          type="button"
          onClick={discardDraft}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-semibold text-rose-700"
        >
          <RotateCcw className="h-4 w-4" />
          Сбросить черновик
        </button>

        <button
          type="button"
          onClick={checkDraft}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Save className="h-4 w-4" />
          Проверить изменения
        </button>
      </div>
    </section>
  );
}
