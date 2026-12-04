import { NextRequest, NextResponse } from "next/server";
import { flaskUrl } from "@/shared/api/flask.server";

interface RouteContext {
  params: Promise<{ itemId: string }>;
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== request.nextUrl.origin) {
    return fail("Недопустимый источник запроса", 403);
  }

  const token = request.cookies.get("pantera_session")?.value;

  if (!token) {
    return fail("Необходима авторизация", 401);
  }

  const { itemId } = await params;
  const numericId = Number(itemId);

  if (!/^[1-9]\d*$/.test(itemId) || !Number.isSafeInteger(numericId)) {
    return fail("Некорректный ID позиции", 400);
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return fail("Ожидается JSON", 415);
  }

  let body: unknown;

  try {
    const raw = await request.text();

    if (raw.length > 1024) {
      return fail("Слишком большой запрос", 413);
    }

    body = JSON.parse(raw);
  } catch {
    return fail("Некорректный JSON", 400);
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    !("work_status" in body) ||
    typeof body.work_status !== "string"
  ) {
    return fail("work_status обязателен", 400);
  }

  const workStatus = body.work_status.trim();

  if (!/^[a-z][a-z0-9_]{0,49}$/.test(workStatus)) {
    return fail("Некорректный статус позиции", 400);
  }

  try {
    const upstream = await fetch(flaskUrl(`requests/items/${numericId}`), {
      method: "PATCH",
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        work_status: workStatus,
      }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      return fail("Неожиданный ответ Flask", 502);
    }

    const contentType = upstream.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      return fail("Некорректный ответ Flask", 502);
    }

    const data: unknown = await upstream.json();

    if (!upstream.ok) {
      const error =
        data &&
        typeof data === "object" &&
        "error" in data &&
        typeof data.error === "string"
          ? data.error
          : "Не удалось изменить статус";

      return fail(error, upstream.status >= 500 ? 502 : upstream.status);
    }

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return fail(
      "Связь с Flask прервана. Проверьте статус перед повторной попыткой.",
      502,
    );
  }
}
