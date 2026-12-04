import { NextRequest, NextResponse } from "next/server";

import { flaskUrl } from "@/shared/api/flask.server";

interface RouteContext {
  params: Promise<{ requestId: string }>;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  // Защита cookie-авторизованного write-endpoint
  const origin = request.headers.get("origin");

  if (!origin || origin !== request.nextUrl.origin) {
    return errorResponse("Недопустимый источник запроса", 403);
  }

  const { requestId } = await params;

  if (!/^[1-9]\d*$/.test(requestId)) {
    return errorResponse("Некорректный ID заявки", 400);
  }

  const id = Number(requestId);

  if (!Number.isSafeInteger(id)) {
    return errorResponse("Некорректный ID заявки", 400);
  }

  const token = request.cookies.get("pantera_session")?.value;

  if (!token) {
    return errorResponse("Необходима авторизация", 401);
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().includes("application/json")) {
    return errorResponse("Ожидается JSON", 415);
  }

  let body: unknown;

  try {
    const raw = await request.text();

    if (raw.length > 65536) {
      return errorResponse("Слишком большой запрос", 413);
    }

    body = JSON.parse(raw);
  } catch {
    return errorResponse("Некорректный JSON", 400);
  }

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) ||
    !("comment" in body) ||
    typeof body.comment !== "string"
  ) {
    return errorResponse("Поле comment должно быть строкой", 400);
  }

  const comment = body.comment;

  try {
    const upstream = await fetch(flaskUrl(`requests/${id}`), {
      method: "PATCH",
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ comment }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      return errorResponse("Неожиданный ответ Flask", 502);
    }

    if (!upstream.ok) {
      if (upstream.status === 401) {
        return errorResponse("Сессия недействительна", 401);
      }

      if (upstream.status === 403) {
        return errorResponse("Недостаточно прав", 403);
      }

      if (upstream.status === 404) {
        return errorResponse("Заявка не найдена", 404);
      }

      if (upstream.status >= 500) {
        return errorResponse("Ошибка сервера Flask", 502);
      }

      return errorResponse("Flask отклонил изменение заявки", upstream.status);
    }

    // Не предполагаем, что Flask обязательно возвращает
    // JSON с объектом заявки после PATCH.
    return NextResponse.json({ success: true });
  } catch {
    return errorResponse("Не удалось связаться с сервером Flask", 502);
  }
}
