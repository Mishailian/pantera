"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowRight, Eye, EyeOff, LogIn } from "lucide-react";

interface LoginResponse {
  error?: string;
  pending?: boolean;
  user?: {
    id: number;
    full_name?: string;
    number?: string;
  };
}

export function LoginForm() {
  const router = useRouter();

  const [number, setNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const login = number.trim();

    if (!login || !password) {
      setError("Введите логин и пароль");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          number: login,
          password,
        }),
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            (data.pending
              ? "Аккаунт ожидает подтверждения"
              : "Не удалось выполнить вход"),
        );
        return;
      }

      // Успешный HTTP 200 означает, что Next.js
      // проверил пароль через Flask и установил
      // HttpOnly-cookie pantera_session.
      //
      // Поле success: true здесь не требуется.

      router.replace("/store/page/1");
      router.refresh();
    } catch (error) {
      console.error("Login failed:", error);

      setError("Нет соединения с сервером. Попробуйте ещё раз.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-slate-200 " +
    "bg-white px-4 text-sm outline-none transition " +
    "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-9">
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
            <LogIn className="h-6 w-6" />
          </div>

          <h1 className="text-3xl font-black text-slate-900">Вход в Pantera</h1>

          <p className="mt-2 text-sm text-slate-500">
            Авторизация в системе управления заявками
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">
              Логин
            </span>

            <input
              required
              type="text"
              autoComplete="username"
              value={number}
              onChange={(event) => {
                setNumber(event.target.value);
                setError("");
              }}
              className={inputClass}
              placeholder="Введите логин"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">
              Пароль
            </span>

            <div className="relative">
              <input
                required
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                className={`${inputClass} pr-12`}
                placeholder="Введите пароль"
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                className="absolute right-4 top-3 text-slate-400 transition hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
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
            disabled={isSubmitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Входим..." : "Войти"}

            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Нет аккаунта?{" "}
          <Link
            href="/register"
            className="font-bold text-indigo-600 hover:underline"
          >
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </main>
  );
}
