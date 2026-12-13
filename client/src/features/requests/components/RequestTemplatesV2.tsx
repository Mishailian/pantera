
"use client";

import { useEffect, useState } from "react";
import {
  FilePlus2,
  FolderOpen,
  Trash2,
  X,
} from "lucide-react";

import type { RequestDraftV2 } from "../v2/request-draft";

import {
  type RequestTemplateV2,
  getTemplates,
  saveTemplate,
  deleteTemplate,
} from "../v2/request-templates";

interface Props {
  userId: number;
  draft: RequestDraftV2;
  onLoad: (draft: RequestDraftV2) => void;
}

export function RequestTemplatesV2({
  userId,
  draft,
  onLoad,
}: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [templates, setTemplates] =
    useState<RequestTemplateV2[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setTemplates(getTemplates(userId));
  }, [userId]);

  function handleSave() {
    const title = name.trim();

    if (!title) {
      setError("Введи название шаблона.");
      return;
    }

    if (!draft.items.length) {
      setError("Добавь хотя бы одну позицию.");
      return;
    }

    try {
      saveTemplate(userId, title, draft);
      setTemplates(getTemplates(userId));
      setName("");
      setError("");
    } catch {
      setError("Не удалось сохранить шаблон.");
    }
  }

  function handleLoad(template: RequestTemplateV2) {
    if (
      !window.confirm(
        `Загрузить шаблон «${template.name}»? Текущая заявка будет заменена.`,
      )
    ) {
      return;
    }

    onLoad({
      version: 2,
      purpose: template.data.purpose,
      department: template.data.department,
      signers: [...template.data.signers],
      items: template.data.items.map((item) => ({
        ...item,
        id: crypto.randomUUID(),
      })),
      updatedAt: new Date().toISOString(),
    });

    setOpen(false);
  }

  function handleDelete(template: RequestTemplateV2) {
    if (
      !window.confirm(
        `Удалить шаблон «${template.name}»?`,
      )
    ) {
      return;
    }

    try {
      deleteTemplate(userId, template.id);
      setTemplates(getTemplates(userId));
      setError("");
    } catch {
      setError("Не удалось удалить шаблон.");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="font-bold text-slate-900">
            Шаблоны заявок
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Сохраняй повторяющиеся наборы товаров.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FolderOpen size={17} />
          Шаблоны

          {templates.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
              {templates.length}
            </span>
          )}
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Шаблоны заявок"
            className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-3xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-xl font-bold">
                  Шаблоны заявок
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Сохранённые наборы товаров и настроек
                </p>
              </div>

              <button
                type="button"
                aria-label="Закрыть"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </header>

            <div className="space-y-4 overflow-y-auto p-5">
              <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                <label
                  htmlFor="v2-template-name"
                  className="block text-sm font-semibold"
                >
                  Название нового шаблона
                </label>

                <input
                  id="v2-template-name"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Например, расходники для цеха"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />

                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  <FilePlus2 size={17} />
                  Сохранить текущую заявку
                </button>
              </div>

              {error && (
                <p role="alert" className="text-sm text-rose-600">
                  {error}
                </p>
              )}

              <h3 className="font-bold text-slate-900">
                Сохранённые шаблоны
              </h3>

              {templates.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  Пока ни одного шаблона
                </p>
              ) : (
                <div className="space-y-2">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {template.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {template.data.items.length} позиций
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleLoad(template)}
                        className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                      >
                        Загрузить
                      </button>

                      <button
                        type="button"
                        title="Удалить шаблон"
                        aria-label={`Удалить шаблон ${template.name}`}
                        onClick={() => handleDelete(template)}
                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <footer className="flex justify-end border-t border-slate-100 p-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Готово
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}

