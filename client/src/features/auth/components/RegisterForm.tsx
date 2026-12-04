"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowRight, Eye, EyeOff, UserPlus } from "lucide-react";

interface RegistrationRole {
  id: number;
  name: string;
  description: string | null;
}

interface RegisterFormData {
  full_name: string;
  number: string;
  password: string;
  confirmPassword: string;
  role_name: string;
}

function readError(value: unknown, fallback: string): string {
  if (
    value &&
    typeof value === "object" &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }

  return fallback;
}

function isRegistrationRole(value: unknown): value is RegistrationRole {
  if (!value || typeof value !== "object") {
    return false;
  }

  const role = value as Record<string, unknown>;

  return (
    typeof role.id === "number" &&
    typeof role.name === "string" &&
    (typeof role.description === "string" || role.description === null)
  );
}

const EMPTY_FORM: RegisterFormData = {
  full_name: "",
  number: "",
  password: "",
  confirmPassword: "",
  role_name: "",
};

const INPUT_CLASS =
  "h-12 w-full rounded-xl border border-slate-200 bg-white " +
  "px-4 text-sm outline-none transition " +
  "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function RegisterForm() {
  const router = useRouter();

  const [form, setForm] = useState<RegisterFormData>({
    ...EMPTY_FORM,
  });

  const [roles, setRoles] = useState<RegistrationRole[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRoles() {
      try {
        const response = await fetch("/api/auth/registration-roles", {
          cache: "no-store",
          signal: controller.signal,
        });

        const data: unknown = await response.json();

        if (!response.ok || !Array.isArray(data)) {
          throw new Error(readError(data, "Не удалось загрузить роли"));
        }

        const valid = data.filter(isRegistrationRole);

        if (valid.length === 0) {
          throw new Error("Список доступных ролей пуст");
        }

        setRoles(valid);
      } catch (cause) {
        if (controller.signal.aborted) return;

        setRolesError(
          cause instanceof Error ? cause.message : "Не удалось загрузить роли",
        );
      } finally {
        if (!controller.signal.aborted) {
          setRolesLoading(false);
        }
      }
    }

    void loadRoles();

    return () => controller.abort();
  }, []);

  function updateField(name: keyof RegisterFormData, value: string) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    if (
      !form.full_name.trim() ||
      !form.number.trim() ||
      !form.password ||
      !form.role_name
    ) {
      setError("Заполните все обязательные поля");
      return;
    }

    if (form.password.length < 8) {
      setError("Пароль должен содержать минимум 8 символов");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }

    if (!roles.some((role) => role.name === form.role_name)) {
      setError("Выберите доступную роль");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          number: form.number.trim(),
          password: form.password,
          role_name: form.role_name,
        }),
      });

      const data: unknown = await response.json();

      if (!response.ok) {
        setError(readError(data, "Не удалось создать аккаунт"));
        return;
      }

      if (
        data &&
        typeof data === "object" &&
        "pending" in data &&
        data.pending === true
      ) {
        setSuccess(
          "Заявка на регистрацию отправлена. " +
            "После подтверждения начальником отдела " +
            "вы сможете войти в систему.",
        );

        setForm({ ...EMPTY_FORM });
        return;
      }

      if (
        data &&
        typeof data === "object" &&
        "success" in data &&
        data.success === true
      ) {
        router.replace("/profile");
        router.refresh();
        return;
      }

      setError("Сервер вернул неожиданный ответ.");
    } catch {
      setError(
        "Нет соединения с сервером. " + "Проверьте сеть и повторите попытку.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-9">
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <UserPlus className="h-6 w-6" />
          </div>

          <h1 className="text-3xl font-black text-slate-900">Регистрация</h1>

          <p className="mt-2 text-sm text-slate-500">
            Создайте аккаунт в системе Pantera
          </p>
        </div>

        {success ? (
          <div className="space-y-5">
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm leading-6 text-emerald-800"
            >
              {success}
            </div>

            <Link
              href="/auth"
              className="inline-flex items-center gap-2 font-semibold text-indigo-600"
            >
              Перейти ко входу
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                ФИО
              </span>

              <input
                required
                autoComplete="name"
                maxLength={200}
                value={form.full_name}
                onChange={(event) =>
                  updateField("full_name", event.target.value)
                }
                className={INPUT_CLASS}
                placeholder="Иванов Иван Иванович"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Номер телефона
              </span>

              <input
                required
                type="tel"
                autoComplete="tel"
                maxLength={30}
                value={form.number}
                onChange={(event) => updateField("number", event.target.value)}
                className={INPUT_CLASS}
                placeholder="+7..."
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Роль
              </span>

              <select
                required
                value={form.role_name}
                onChange={(event) =>
                  updateField("role_name", event.target.value)
                }
                disabled={rolesLoading || Boolean(rolesError)}
                className={INPUT_CLASS}
              >
                <option value="">
                  {rolesLoading ? "Загрузка ролей..." : "Выберите роль"}
                </option>

                {roles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.description || role.name}
                  </option>
                ))}
              </select>

              {rolesError && (
                <p className="mt-2 text-sm text-rose-600">{rolesError}</p>
              )}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Пароль
              </span>

              <div className="relative">
                <input
                  required
                  minLength={8}
                  maxLength={128}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  className={`${INPUT_CLASS} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Скрыть пароль" : "Показать пароль"
                  }
                  className="absolute right-4 top-3 text-slate-400"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Повторите пароль
              </span>

              <input
                required
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(event) =>
                  updateField("confirmPassword", event.target.value)
                }
                className={INPUT_CLASS}
              />
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || rolesLoading || Boolean(rolesError)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Создаём аккаунт..." : "Зарегистрироваться"}

              {!isSubmitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        )}

        {!success && (
          <p className="mt-6 text-center text-sm text-slate-500">
            Уже есть аккаунт?{" "}
            <Link
              href="/auth"
              className="font-bold text-indigo-600 hover:underline"
            >
              Войти
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
