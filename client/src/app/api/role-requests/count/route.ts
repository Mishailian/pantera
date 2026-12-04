import { NextRequest, NextResponse } from "next/server";

import { flaskUrl } from "@/shared/api/flask.server";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("pantera_session")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Необходима авторизация" },
      { status: 401 },
    );
  }

  try {
    const response = await fetch(flaskUrl("role-requests/count"), {
      method: "GET",
      headers: {
        Authorization: `Token ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });

    if (response.status === 401) {
      return NextResponse.json(
        { error: "Сессия недействительна" },
        { status: 401 },
      );
    }

    if (response.status === 403) {
      return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: "Не удалось получить счётчик согласований" },
        { status: 502 },
      );
    }

    if (!response.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { error: "Некорректный ответ Flask" },
        { status: 502 },
      );
    }

    const data: unknown = await response.json();

    if (
      !data ||
      typeof data !== "object" ||
      !("count" in data) ||
      typeof data.count !== "number" ||
      !Number.isSafeInteger(data.count) ||
      data.count < 0
    ) {
      return NextResponse.json(
        { error: "Flask вернул некорректный счётчик" },
        { status: 502 },
      );
    }

    return NextResponse.json(
      { count: data.count },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Flask временно недоступен" },
      { status: 502 },
    );
  }
}
