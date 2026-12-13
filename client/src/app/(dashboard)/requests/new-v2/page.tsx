
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, RefreshCw } from "lucide-react";

import { RequestComposerV2 } from "@/features/requests/components/RequestComposerV2";

type SessionState =
  | { status: "loading" }
  | { status: "ready"; userId: number }
  | { status: "error"; message: string };

function parseUserId(value: unknown): number | null {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value)
  ) {
    return null;
  }

  const id = value.id;

  if (
    typeof id !== "number" &&
    typeof id !== "string"
  ) {
    return null;
  }

  const parsed = Number(id);

  return Number.isSafeInteger(parsed) &&
    parsed > 0
    ? parsed
    : null;
}

export default function NewRequestV2Page() {
  const router = useRouter();

  const [session, setSession] =
    useState<SessionState>({
      status: "loading",
    });

  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCurrentUser() {
      setSession({ status: "loading" });

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          router.replace("/auth");
          return;
        }

        if (!response.ok) {
          throw new Error(
            `Не удалось получить профиль: HTTP ${response.status}`,
          );
        }

        const data: unknown = await response.json();

        const userId = parseUserId(data);

        if (userId === null) {
          throw new Error(
            "Сервер не вернул корректный ID пользователя",
          );
        }

        if (!controller.signal.aborted) {
          setSession({
            status: "ready",
            userId,
          });
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setSession({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Не удалось загрузить пользователя",
        });
      }
    }

    void loadCurrentUser();

    return () => controller.abort();
  }, [router, retry]);

  if (session.status === "loading") {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4">
        <LoaderCircle
          className="h-9 w-9 animate-spin text-indigo-600"
        />

        <p className="text-sm font-medium text-slate-500">
          Подготавливаем редактор заявки...
        </p>
      </div>
    );
  }

  if (session.status === "error") {
    return (
      <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          Не удалось открыть редактор
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          {session.message}
        </p>

        <button
          type="button"
          onClick={() =>
            setRetry((previous) => previous + 1)
          }
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <RefreshCw size={17} />
          Повторить
        </button>
      </div>
    );
  }

  return (
    <RequestComposerV2
      key={session.userId}
      userId={session.userId}
    />
  );
}

