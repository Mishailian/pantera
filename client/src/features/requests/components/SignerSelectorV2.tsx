
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

const STORAGE_KEY = "pantera:v2:signer-directory";

const DEFAULT_SIGNERS = [
  "Начальник МЭС - Суслов В. А.",
  "Начальник МЦ - Гуда Т. А.",
  "Главный бухгалтер - Чеченева А. А.",
  "Начальник HR - Новосёлова Е. О.",
  "Начальник ОИТ - Голубцов Е. С.",
  "Главный механик - Ложкин И. М.",
  "Главный энергетик - Славных М. А.",
  "Зам. начальника ЦПВС - Гуменный А. В.",
  "Начальник цеха ЦПВС - Санников С. В.",
  "Мастер насосной и теплосетей ЦПВС - Маркевич Е. В.",
  "Начальник производства ШП - Соколова Л. К.",
  "Энергетик - Балашов Ю. А.",
  "Инженер-электроник - Суханов А. П.",
  "Зам. Главного энергетика - Пермяков Н. Ф.",
  "Начальник РСГ - Жованик А. Ю.",
  "Начальник службы безопасности - Пузырёв В. А.",
  "Заместитель начальника службы безопасности - Ильиных М. Н.",
  "Главный метролог - Корелина Е. В.",
  "Начальник заводской лаборотории - Пономарева Н. Ю.",
  "Заместитель главного механика - Поспелов С. А.",
  "Начальник инструментального участка - Аленбаторов П. И.",
];

interface Props {
  value: string[];
  onChange: (signers: string[]) => void;
}

export function SignerSelectorV2({
  value,
  onChange,
}: Props) {
  const [directory, setDirectory] =
    useState<string[]>(DEFAULT_SIGNERS);

  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [editing, setEditing] =
    useState<string | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const saved: unknown = JSON.parse(raw);

        if (Array.isArray(saved)) {
          setDirectory(
            [...new Set(
              saved.filter(
                (item): item is string =>
                  typeof item === "string" &&
                  Boolean(item.trim())
              )
            )]
          );
        }
      }
    } catch {
      console.warn("Ошибка загрузки справочника");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(directory)
      );
    } catch {
      setError("Не удалось сохранить справочник");
    }
  }, [directory, loaded]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return directory.filter((signer) =>
      signer.toLowerCase().includes(query)
    );
  }, [directory, search]);

  function toggle(signer: string) {
    onChange(
      value.includes(signer)
        ? value.filter((item) => item !== signer)
        : [...value, signer]
    );
  }

  function startCreate() {
    setEditing("");
    setInput("");
    setError("");
  }

  function startEdit(signer: string) {
    setEditing(signer);
    setInput(signer);
    setError("");
  }

  function save() {
    const next = input.trim().replace(/\s+/g, " ");

    if (!next) {
      setError("Укажи должность и ФИО");
      return;
    }

    if (
      directory.some(
        (item) =>
          item !== editing &&
          item.toLowerCase() === next.toLowerCase()
      )
    ) {
      setError("Такой подписант уже существует");
      return;
    }

    if (editing === "") {
      setDirectory((previous) => [
        ...previous,
        next,
      ]);
    } else if (editing !== null) {
      const old = editing;

      setDirectory((previous) =>
        previous.map((item) =>
          item === old ? next : item
        )
      );

      onChange(
        value.map((item) =>
          item === old ? next : item
        )
      );
    }

    setEditing(null);
    setInput("");
    setError("");
  }

  function remove(signer: string) {
    if (!window.confirm(
      `Удалить из справочника: ${signer}?`
    )) {
      return;
    }

    setDirectory((previous) =>
      previous.filter((item) => item !== signer)
    );

    onChange(
      value.filter((item) => item !== signer)
    );
  }

  function move(index: number, offset: number) {
    const target = index + offset;

    if (target < 0 || target >= value.length) {
      return;
    }

    const reordered = [...value];

    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];

    onChange(reordered);
  }

  const fieldClass =
    "w-full rounded-xl border border-slate-200 " +
    "px-3 py-2.5 text-sm outline-none " +
    "focus:border-indigo-500";

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-bold">
            <Users size={19} />
            Подписанты документа
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            В DOCX попадут в указанном порядке
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Выбрать
        </button>
      </div>

      {value.length === 0 ? (
        <p className="text-sm text-slate-400">
          Подписанты пока не выбраны
        </p>
      ) : (
        <div className="space-y-2">
          {value.map((signer, index) => (
            <div
              key={`${signer}-${index}`}
              className="flex items-center gap-2 rounded-xl bg-slate-50 p-3"
            >
              <span className="min-w-0 flex-1 text-sm">
                {signer}
              </span>

              <button
                type="button"
                title="Выше"
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp size={16} />
              </button>

              <button
                type="button"
                title="Ниже"
                disabled={index === value.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown size={16} />
              </button>

              <button
                type="button"
                title="Убрать из документа"
                onClick={() => toggle(signer)}
                className="text-rose-500"
              >
                <X size={17} />
              </button>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Справочник подписантов"
            className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b p-5">
              <h3 className="text-lg font-bold">
                Справочник подписантов
              </h3>

              <button
                type="button"
                aria-label="Закрыть"
                onClick={() => setOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 border-b p-4">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  className={`${fieldClass} pl-10`}
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Найти по фамилии или должности"
                />
              </div>

              <button
                type="button"
                onClick={startCreate}
                className="flex items-center gap-2 text-sm font-semibold text-indigo-600"
              >
                <Plus size={17} />
                Добавить подписанта
              </button>

              {editing !== null && (
                <div className="space-y-2 rounded-xl bg-indigo-50 p-3">
                  <input
                    autoFocus
                    className={fieldClass}
                    value={input}
                    onChange={(event) =>
                      setInput(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        save();
                      }
                    }}
                    placeholder="Должность - Фамилия И. О."
                  />

                  {error && (
                    <p className="text-xs text-rose-600">
                      {error}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={save}
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"
                    >
                      Сохранить
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditing(null);
                        setError("");
                      }}
                      className="rounded-lg border px-3 py-2 text-xs"
                    >
                      Отмена
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {filtered.map((signer) => {
                const selected = value.includes(signer);

                return (
                  <div
                    key={signer}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggle(signer)}
                      aria-pressed={selected}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                        selected
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {selected && <Check size={16} />}
                    </button>

                    <span className="min-w-0 flex-1 text-sm">
                      {signer}
                    </span>

                    <button
                      type="button"
                      title="Изменить"
                      onClick={() => startEdit(signer)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      title="Удалить"
                      onClick={() => remove(signer)}
                      className="text-rose-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}

              {!filtered.length && (
                <p className="py-6 text-center text-sm text-slate-400">
                  Никого не нашли
                </p>
              )}
            </div>

            <div className="flex justify-end border-t p-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Готово
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

