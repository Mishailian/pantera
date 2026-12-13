
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Link2,
  LoaderCircle,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";

import {
  type EditorMode,
  type Priority,
  type RequestDraftV2,
  type RequestItemV2,
  PRIORITIES,
  emptyDraft,
  newItem,
  readDraft,
  writeDraft,
} from "../v2/request-draft";

import {
  prepareDocxRequest,
  type DocxUserV2,
} from "../v2/request-docx-adapter";

import { SmartLink } from "@/shared/ui/SmartLink";
import { RequestCommentFieldV2 } from "./RequestCommentFieldV2";
import { RequestTemplatesV2 } from "./RequestTemplatesV2";
import { SignerSelectorV2 } from "./SignerSelectorV2";

interface Props {
  userId: number;
}

type Stage =
  | "mode"
  | "priority"
  | "restore"
  | "editor";

type BulkPriority =
  | "normal"
  | "urgent"
  | "critical";

const BULK_PRIORITIES: BulkPriority[] = [
  "normal",
  "urgent",
  "critical",
];

const UNITS = [
  "шт",
  "компл",
  "упак",
  "м",
  "м²",
  "мм",
  "см",
  "кг",
  "л",
];

const INPUT_CLASS =
  "w-full min-w-0 rounded-xl border border-slate-200 " +
  "bg-white px-3 py-2.5 text-sm text-slate-800 " +
  "outline-none transition focus:border-indigo-500 " +
  "focus:ring-2 focus:ring-indigo-100";

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

function PriorityDot({
  priority,
}: {
  priority: Priority;
}) {
  return (
    <span
      className="inline-block h-3 w-3 shrink-0 rounded-full"
      style={{
        backgroundColor: PRIORITIES[priority].color,
      }}
    />
  );
}

function hasDraftContent(
  draft: RequestDraftV2,
): boolean {
  return (
    draft.items.length > 0 ||
    Boolean(draft.purpose.trim()) ||
    draft.signers.length > 0 ||
    draft.department !== "supply"
  );
}

function getObject(
  value: unknown,
): Record<string, unknown> | null {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return null;
  }

  return value as Record<string, unknown>;
}

function getString(
  value: unknown,
): string {
  return typeof value === "string"
    ? value.trim()
    : "";
}

async function fetchDocxUser(
  expectedUserId: number,
): Promise<DocxUserV2> {
  const response = await fetch("/api/auth/me", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  if (response.status === 401) {
    throw new Error(
      "Сессия истекла. Выполни вход заново.",
    );
  }

  if (!response.ok) {
    throw new Error(
      `Не удалось получить профиль сотрудника: HTTP ${response.status}`,
    );
  }

  const payload: unknown = await response.json();

  const root = getObject(payload);

  // Обычно /api/auth/me возвращает самого пользователя.
  // Дополнительно поддерживаем обёртку { user: ... }.
  const user =
    getObject(root?.user) ?? root;

  if (!user) {
    throw new Error(
      "Сервер вернул некорректный профиль.",
    );
  }

  const id = Number(user.id);

  if (
    !Number.isSafeInteger(id) ||
    id !== expectedUserId
  ) {
    throw new Error(
      "Пользователь изменился. Обнови страницу.",
    );
  }

  const role = getObject(user.role);

  const fullName = getString(user.full_name);

  const roleLabel =
    getString(user.role_label) ||
    getString(role?.label) ||
    getString(role?.name);

  if (!fullName) {
    throw new Error(
      "В профиле отсутствует ФИО сотрудника.",
    );
  }

  return {
    full_name: fullName,
    role_label: roleLabel,
  };
}

export function RequestComposerV2({
  userId,
}: Props) {
  return (
    <RequestComposerSession
      key={userId}
      userId={userId}
    />
  );
}

function RequestComposerSession({
  userId,
}: Props) {
  const [stage, setStage] =
    useState<Stage>("mode");

  const [mode, setMode] =
    useState<EditorMode>("quick");

  const [initialPriority, setInitialPriority] =
    useState<BulkPriority>("normal");

  const [draft, setDraft] =
    useState<RequestDraftV2>(emptyDraft);

  const [savedDraft, setSavedDraft] =
    useState<RequestDraftV2 | null>(null);

  const [storageReady, setStorageReady] =
    useState(false);

  const [canPersist, setCanPersist] =
    useState(false);

  const [storageError, setStorageError] =
    useState("");

  const [saveState, setSaveState] = useState<
    "idle" | "saved" | "error"
  >("idle");

  const [newUrl, setNewUrl] =
    useState("");

  const [newQuantity, setNewQuantity] =
    useState("1");

  const [bulkUrls, setBulkUrls] =
    useState("");

  const [undoItems, setUndoItems] =
    useState<RequestItemV2[] | null>(null);

  const [docxLoading, setDocxLoading] =
    useState(false);

  const [docxError, setDocxError] =
    useState("");

  useEffect(() => {
    const stored = readDraft(userId);

    setSavedDraft(
      stored && hasDraftContent(stored)
        ? stored
        : null,
    );

    setStorageReady(true);
  }, [userId]);

  useEffect(() => {
    if (!canPersist || !storageReady) {
      return;
    }

    try {
      writeDraft(userId, draft);
      setStorageError("");
      setSaveState("saved");
    } catch {
      setStorageError(
        "Браузер не смог сохранить черновик.",
      );
      setSaveState("error");
    }
  }, [
    userId,
    draft,
    canPersist,
    storageReady,
  ]);

  function openEditor(
    nextDraft: RequestDraftV2,
  ) {
    setUndoItems(null);
    setDraft(nextDraft);
    setStage("editor");
    setCanPersist(true);
  }

  function choosePriority(
    priority: BulkPriority,
  ) {
    setInitialPriority(priority);

    if (savedDraft) {
      setStage("restore");
    } else {
      openEditor(emptyDraft());
    }
  }

  function restoreDraft() {
    openEditor(savedDraft ?? emptyDraft());
  }

  function startNewDraft() {
    if (
      savedDraft &&
      !window.confirm(
        "Начать новую заявку? Старый черновик будет заменён.",
      )
    ) {
      return;
    }

    setSavedDraft(null);
    openEditor(emptyDraft());
  }

  function patchDraft(
    patch: Partial<RequestDraftV2>,
  ) {
    setDraft((current) => ({
      ...current,
      ...patch,
    }));
  }

  function patchItem(
    id: string,
    patch: Partial<RequestItemV2>,
  ) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id
          ? { ...item, ...patch }
          : item,
      ),
    }));
  }

  function addItem(
    item: RequestItemV2,
  ) {
    setDraft((current) => ({
      ...current,
      items: [
        ...current.items,
        item,
      ],
    }));
  }

  function addManualItem() {
    addItem(newItem(initialPriority));
  }

  function addUrlItem(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const url = newUrl.trim();
    const quantity = Number(newQuantity);

    if (!isHttpUrl(url)) {
      window.alert(
        "Укажи корректную ссылку.",
      );
      return;
    }

    if (
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      window.alert(
        "Количество должно быть больше нуля.",
      );
      return;
    }

    addItem({
      ...newItem(initialPriority),
      url,
      quantity: newQuantity,
    });

    setNewUrl("");
    setNewQuantity("1");
  }

  function addBulkUrls() {
    const lines = bulkUrls
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const valid = lines.filter(
      isHttpUrl,
    );

    if (!valid.length) {
      window.alert(
        "Корректные ссылки не найдены.",
      );
      return;
    }

    setDraft((current) => ({
      ...current,
      items: [
        ...current.items,
        ...valid.map((url) => ({
          ...newItem(initialPriority),
          url,
        })),
      ],
    }));

    setBulkUrls("");

    if (valid.length !== lines.length) {
      window.alert(
        `Добавлено ${valid.length}. ` +
        `Пропущено ${lines.length - valid.length}.`,
      );
    }
  }

  function removeItem(
    id: string,
  ) {
    setDraft((current) => ({
      ...current,
      items: current.items.filter(
        (item) => item.id !== id,
      ),
    }));
  }

  function duplicateItem(
    id: string,
  ) {
    setDraft((current) => {
      const index =
        current.items.findIndex(
          (item) => item.id === id,
        );

      if (index < 0) {
        return current;
      }

      const cloned = {
        ...current.items[index],
        id: crypto.randomUUID(),
      };

      const items = [
        ...current.items,
      ];

      items.splice(
        index + 1,
        0,
        cloned,
      );

      return {
        ...current,
        items,
      };
    });
  }

  function changeAllPriorities(
    priority: BulkPriority,
  ) {
    const hasDates = draft.items.some(
      (item) =>
        item.priority === "date" &&
        Boolean(item.requiredDate),
    );

    if (
      hasDates &&
      !window.confirm(
        "Массовое изменение сбросит конкретные даты. Продолжить?",
      )
    ) {
      return;
    }

    setUndoItems(
      draft.items.map((item) => ({
        ...item,
      })),
    );

    setDraft((current) => ({
      ...current,
      items: current.items.map(
        (item) => ({
          ...item,
          priority,
          requiredDate: null,
        }),
      ),
    }));

    setInitialPriority(priority);
  }

  function undoBulkChange() {
    if (!undoItems) {
      return;
    }

    setDraft((current) => ({
      ...current,
      items: undoItems,
    }));

    setUndoItems(null);
  }

  function changeItemPriority(
    id: string,
    priority: Priority,
  ) {
    patchItem(id, {
      priority,
      requiredDate: null,
    });
  }

  function loadTemplate(
    loadedDraft: RequestDraftV2,
  ) {
    setUndoItems(null);
    setDraft(loadedDraft);
    setInitialPriority("normal");
  }

  async function handleDownloadDocx() {
    if (docxLoading) return;

    setDocxError("");
    setDocxLoading(true);

    try {
      const currentUser =
        await fetchDocxUser(userId);

      const documentData =
        prepareDocxRequest(
          draft,
          currentUser,
        );

      // Старый генератор остаётся без изменений.
      // Путь рассчитан для client/docx/docx_creator.js.
      const { docxCreator } = await import(
        "../../../../docx/docx_creator"
      );

      docxCreator(
        documentData,
        draft.signers,
      );
    } catch (error) {
      setDocxError(
        error instanceof Error
          ? error.message
          : "Не удалось сформировать DOCX.",
      );
    } finally {
      setDocxLoading(false);
    }
  }

  if (!storageReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Подготавливаем редактор...
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 pb-24 md:p-8">
      {stage === "mode" && (
        <section className="mx-auto max-w-3xl space-y-8 py-12">
          <div className="space-y-3 text-center">
            <h1 className="text-4xl font-black text-slate-950">
              Новая заявка
            </h1>

            <p className="text-sm leading-6 text-slate-500">
              Выберите удобный способ добавления товаров.
              Переключиться можно в любой момент.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode("quick");
                setStage("priority");
              }}
              className="rounded-3xl border border-slate-200 bg-white p-7 text-left shadow-sm transition hover:border-indigo-300 hover:shadow-lg"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Link2 size={26} />
              </span>

              <span className="mt-5 block text-xl font-black">
                По ссылке
              </span>

              <span className="mt-3 block text-sm leading-6 text-slate-500">
                Вставьте ссылку на товар и количество.
                Название пока можно указать вручную.
                Автоматический разбор добавим через C#.
              </span>

              <span className="mt-5 flex items-center gap-2 text-sm font-bold text-indigo-600">
                Выбрать
                <ArrowRight size={17} />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("manual");
                setStage("priority");
              }}
              className="rounded-3xl border border-slate-200 bg-white p-7 text-left shadow-sm transition hover:border-indigo-300 hover:shadow-lg"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                <Plus size={26} />
              </span>

              <span className="mt-5 block text-xl font-black">
                Обычная заявка
              </span>

              <span className="mt-3 block text-sm leading-6 text-slate-500">
                Добавляйте позиции самостоятельно:
                наименование, единица, количество,
                комментарий и срочность.
              </span>

              <span className="mt-5 flex items-center gap-2 text-sm font-bold text-indigo-600">
                Выбрать
                <ArrowRight size={17} />
              </span>
            </button>
          </div>
        </section>
      )}

      {stage === "priority" && (
        <section className="mx-auto max-w-xl space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl md:p-8">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Насколько срочная заявка?
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Выберите общий приоритет для новых позиций.
              Позже его можно изменить для каждого товара.
            </p>
          </div>

          <div className="space-y-3">
            {BULK_PRIORITIES.map(
              (priority) => {
                const option =
                  PRIORITIES[priority];

                return (
                  <button
                    key={priority}
                    type="button"
                    onClick={() =>
                      choosePriority(priority)
                    }
                    className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-indigo-300 hover:bg-slate-50"
                  >
                    <span
                      className="h-12 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          option.color,
                      }}
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-slate-900">
                        {option.label}
                      </span>

                      <span className="mt-1 block text-sm leading-5 text-slate-500">
                        {option.description}
                      </span>
                    </span>

                    <ArrowRight
                      size={18}
                      className="text-slate-400"
                    />
                  </button>
                );
              },
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              choosePriority("normal")
            }
            className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            Пропустить, не срочно
          </button>

          <button
            type="button"
            onClick={() => setStage("mode")}
            className="flex items-center gap-2 text-sm text-slate-500"
          >
            <ArrowLeft size={16} />
            Назад
          </button>
        </section>
      )}

      {stage === "restore" && (
        <section className="mx-auto max-w-xl space-y-5 rounded-3xl border border-slate-200 bg-white p-7 shadow-lg">
          <RotateCcw
            size={30}
            className="text-indigo-600"
          />

          <h1 className="text-2xl font-black">
            Найден сохранённый черновик
          </h1>

          <p className="text-sm leading-6 text-slate-500">
            В нём {savedDraft?.items.length ?? 0}
            {" "}позиций. Можно продолжить
            работу или создать новую заявку.
          </p>

          <button
            type="button"
            onClick={restoreDraft}
            className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700"
          >
            Продолжить черновик
          </button>

          <button
            type="button"
            onClick={startNewDraft}
            className="w-full rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-700 hover:bg-slate-50"
          >
            Начать новую заявку
          </button>

          <button
            type="button"
            onClick={() =>
              setStage("priority")
            }
            className="text-sm text-slate-500"
          >
            Назад
          </button>
        </section>
      )}

      {stage === "editor" && (
        <>
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-slate-950">
                Служебная записка
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Добавление и настройка товаров
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
              {saveState === "saved" ? (
                <CheckCircle2
                  size={16}
                  className="text-emerald-600"
                />
              ) : (
                <Save size={16} />
              )}

              {saveState === "error"
                ? "Ошибка сохранения"
                : "Локальный черновик"}
            </div>
          </header>

          {storageError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              {storageError}
            </p>
          )}

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <label className="block">
              <span className="mb-2 block text-sm font-bold">
                Цель покупки
              </span>

              <textarea
                rows={3}
                className={INPUT_CLASS}
                value={draft.purpose}
                onChange={(event) =>
                  patchDraft({
                    purpose: event.target.value,
                  })
                }
                placeholder="Для чего необходимы товары?"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold">
                Подразделение
              </span>

              <select
                className={INPUT_CLASS}
                value={draft.department}
                onChange={(event) =>
                  patchDraft({
                    department: event.target.value,
                  })
                }
              >
                <option value="supply">
                  Отдел снабжения
                </option>

                <option value="rezo">
                  Отдел РЕЗО
                </option>
              </select>
            </label>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-black">
                Добавление товаров
              </h2>

              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {(
                  [
                    ["quick", "По ссылке"],
                    ["manual", "Обычная"],
                  ] as [EditorMode, string][]
                ).map(([editorMode, label]) => (
                  <button
                    key={editorMode}
                    type="button"
                    onClick={() =>
                      setMode(editorMode)
                    }
                    className={
                      "rounded-lg px-4 py-2 text-sm font-bold " +
                      (mode === editorMode
                        ? "bg-white shadow-sm"
                        : "text-slate-500")
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {mode === "quick" ? (
              <div className="space-y-4">
                <form
                  onSubmit={addUrlItem}
                  className="grid gap-3 md:grid-cols-[minmax(0,1fr)_120px_auto]"
                >
                  <input
                    type="url"
                    required
                    className={INPUT_CLASS}
                    placeholder="https://example.ru/product/..."
                    value={newUrl}
                    onChange={(event) =>
                      setNewUrl(event.target.value)
                    }
                    aria-label="Ссылка на товар"
                  />

                  <input
                    type="number"
                    min="0.001"
                    step="any"
                    required
                    className={INPUT_CLASS}
                    value={newQuantity}
                    onChange={(event) =>
                      setNewQuantity(
                        event.target.value,
                      )
                    }
                    aria-label="Количество"
                  />

                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    Добавить
                  </button>
                </form>

                <p className="text-xs leading-5 text-slate-500">
                  Название пока указывается вручную.
                  Автоматический разбор ссылок
                  подключим через C# API.
                </p>

                <details className="rounded-xl bg-slate-50 p-4">
                  <summary className="cursor-pointer text-sm font-bold">
                    Массовое добавление ссылок
                  </summary>

                  <textarea
                    className={`${INPUT_CLASS} mt-3`}
                    rows={5}
                    value={bulkUrls}
                    onChange={(event) =>
                      setBulkUrls(
                        event.target.value,
                      )
                    }
                    placeholder="Одна ссылка на строку"
                  />

                  <button
                    type="button"
                    onClick={addBulkUrls}
                    className="mt-3 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-700"
                  >
                    Добавить все ссылки
                  </button>
                </details>
              </div>
            ) : (
              <button
                type="button"
                onClick={addManualItem}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 p-5 text-sm font-bold text-slate-600 hover:border-indigo-300 hover:bg-indigo-50"
              >
                <Plus size={18} />
                Добавить пустую позицию
              </button>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black">
                Позиции ({draft.items.length})
              </h2>

              <div className="flex flex-wrap gap-2">
                {BULK_PRIORITIES.map(
                  (priority) => (
                    <button
                      key={priority}
                      type="button"
                      onClick={() =>
                        changeAllPriorities(priority)
                      }
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-slate-50"
                    >
                      <PriorityDot
                        priority={priority}
                      />
                      Все: {
                        PRIORITIES[priority].label
                      }
                    </button>
                  ),
                )}

                {undoItems && (
                  <button
                    type="button"
                    onClick={undoBulkChange}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"
                  >
                    <RotateCcw
                      size={14}
                      className="mr-1 inline"
                    />
                    Отменить
                  </button>
                )}
              </div>
            </div>

            {draft.items.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
                Добавь первую позицию
              </div>
            )}

            {draft.items.map(
              (item, index) => (
                <article
                  key={item.id}
                  className="relative space-y-4 overflow-visible rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:z-20 focus-within:z-20"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-slate-400">
                        ПОЗИЦИЯ №{index + 1}
                      </span>

                      <PriorityDot
                        priority={item.priority}
                      />

                      <span className="text-xs font-semibold text-slate-500">
                        {PRIORITIES[item.priority].label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        title="Дублировать"
                        onClick={() =>
                          duplicateItem(item.id)
                        }
                        className="text-slate-500 hover:text-indigo-600"
                      >
                        <Copy size={18} />
                      </button>

                      <button
                        type="button"
                        title="Удалить"
                        onClick={() =>
                          removeItem(item.id)
                        }
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_120px]">
                    <label className="min-w-0">
                      <span className="mb-1 block text-xs font-semibold text-slate-500">
                        Наименование
                      </span>

                      <textarea
                        rows={2}
                        className={INPUT_CLASS}
                        value={item.name}
                        onChange={(event) =>
                          patchItem(item.id, {
                            name: event.target.value,
                          })
                        }
                        placeholder="Наименование товара"
                      />
                    </label>

                    <label className="min-w-0">
                      <span className="mb-1 block text-xs font-semibold text-slate-500">
                        Единица измерения
                      </span>

                      <input
                        className={INPUT_CLASS}
                        list={`units-${item.id}`}
                        value={item.unit}
                        onChange={(event) =>
                          patchItem(item.id, {
                            unit: event.target.value,
                          })
                        }
                      />

                      <datalist
                        id={`units-${item.id}`}
                      >
                        {UNITS.map((unit) => (
                          <option
                            key={unit}
                            value={unit}
                          />
                        ))}
                      </datalist>
                    </label>

                    <label className="min-w-0">
                      <span className="mb-1 block text-xs font-semibold text-slate-500">
                        Количество
                      </span>

                      <input
                        type="number"
                        min="0.001"
                        step="any"
                        className={INPUT_CLASS}
                        value={item.quantity}
                        onChange={(event) =>
                          patchItem(item.id, {
                            quantity: event.target.value,
                          })
                        }
                      />
                    </label>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <label className="min-w-0">
                      <span className="mb-1 block text-xs font-semibold text-slate-500">
                        Срочность
                      </span>

                      <select
                        className={INPUT_CLASS}
                        value={item.priority}
                        onChange={(event) =>
                          changeItemPriority(
                            item.id,
                            event.target.value as Priority,
                          )
                        }
                      >
                        <option value="normal">
                          {PRIORITIES.normal.label}
                        </option>

                        <option value="urgent">
                          {PRIORITIES.urgent.label}
                        </option>

                        <option value="critical">
                          {PRIORITIES.critical.label}
                        </option>

                        <option value="date">
                          {PRIORITIES.date.label}
                        </option>
                      </select>
                    </label>

                    {item.priority === "date" && (
                      <label className="min-w-0">
                        <span className="mb-1 block text-xs font-semibold text-slate-500">
                          Необходимо получить до
                        </span>

                        <input
                          type="date"
                          className={INPUT_CLASS}
                          value={
                            item.requiredDate ?? ""
                          }
                          onChange={(event) =>
                            patchItem(item.id, {
                              requiredDate:
                                event.target.value ||
                                null,
                            })
                          }
                        />
                      </label>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor={`product-url-${item.id}`}
                      className="block text-xs font-semibold text-slate-500"
                    >
                      Ссылка на товар
                    </label>

                    <input
                      id={`product-url-${item.id}`}
                      className={INPUT_CLASS}
                      value={item.url}
                      onChange={(event) =>
                        patchItem(item.id, {
                          url: event.target.value,
                        })
                      }
                      placeholder="https://..."
                    />

                    {isHttpUrl(item.url) && (
                      <div className="flex min-w-0 items-center gap-2">
                        <Link2
                          size={15}
                          className="shrink-0 text-slate-400"
                        />

                        <SmartLink
                          url={item.url}
                        />
                      </div>
                    )}
                  </div>

                  <div className="relative min-w-0">
                    <label className="mb-1 block text-xs font-semibold text-slate-500">
                      Комментарий
                    </label>

                    <RequestCommentFieldV2
                      value={item.description}
                      onChange={(description) =>
                        patchItem(item.id, {
                          description,
                        })
                      }
                    />
                  </div>
                </article>
              ),
            )}
          </section>

          <RequestTemplatesV2
            userId={userId}
            draft={draft}
            onLoad={loadTemplate}
          />

          <SignerSelectorV2
            value={draft.signers}
            onChange={(signers) =>
              patchDraft({ signers })
            }
          />

          {docxError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              {docxError}
            </div>
          )}

          <footer className="sticky bottom-4 z-30 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold">
                  Черновик заявки
                </p>

                <p className="text-xs text-slate-500">
                  Пользователь #{userId}.
                  Автосохранение в этом браузере.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void handleDownloadDocx()
                  }
                  disabled={docxLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {docxLoading ? (
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <Download size={17} />
                  )}

                  {docxLoading
                    ? "Формирование..."
                    : "Скачать DOCX"}
                </button>

                <button
                  type="button"
                  disabled
                  title="Подключим после создания C# API"
                  className="rounded-xl bg-slate-200 px-5 py-3 text-sm font-bold text-slate-500"
                >
                  Отправка появится с C# API
                </button>
              </div>
            </div>
          </footer>
        </>
      )}
    </main>
  );
}

