import { NextRequest, NextResponse } from "next/server";
import { flaskUrl } from "@/shared/api/flask.server";

interface RouteContext {
  params: Promise<{ requestId: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json(
      { error: "Недопустимый источник" },
      { status: 403 },
    );
  }

  const token = request.cookies.get("pantera_session")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Необходима авторизация" },
      { status: 401 },
    );
  }

  const { requestId } = await params;
  const id = Number(requestId);

  if (!/^[1-9]\d*$/.test(requestId) || !Number.isSafeInteger(id)) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return NextResponse.json({ error: "Ожидается JSON" }, { status: 415 });
  }

  let body: unknown;

  try {
    const raw = await request.text();

    if (raw.length > 1024) {
      return NextResponse.json(
        { error: "Слишком большой запрос" },
        { status: 413 },
      );
    }

    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const action =
    body && typeof body === "object" && "action" in body ? body.action : null;

  if (action !== "approve" && action !== "reject") {
    return NextResponse.json(
      { error: "Недопустимое действие" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(flaskUrl(`role-requests/${id}`), {
      method: "PATCH",
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ action }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    if (response.status >= 300 && response.status < 400) {
      return NextResponse.json(
        { error: "Неожиданное перенаправление Flask" },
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

    if (!response.ok) {
      const error =
        data &&
        typeof data === "object" &&
        "error" in data &&
        typeof data.error === "string"
          ? data.error
          : "Не удалось обработать заявку";

      return NextResponse.json(
        { error },
        {
          status: response.status >= 500 ? 502 : response.status,
        },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      {
        error:
          "Связь с Flask прервана. Обновите список перед повторным действием.",
      },
      { status: 502 },
    );
  }
}
