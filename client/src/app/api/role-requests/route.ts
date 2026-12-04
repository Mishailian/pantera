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
    const response = await fetch(flaskUrl("role-requests/"), {
      headers: {
        Authorization: `Token ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    if (response.status === 401 || response.status === 403) {
      return NextResponse.json(
        { error: "Доступ запрещён" },
        { status: response.status },
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: "Не удалось получить запросы" },
        { status: 502 },
      );
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
      return NextResponse.json(
        { error: "Некорректный ответ Flask" },
        { status: 502 },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Сервер Flask недоступен" },
      { status: 502 },
    );
  }
}
