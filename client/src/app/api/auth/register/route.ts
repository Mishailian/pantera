import { NextRequest, NextResponse } from "next/server";

import { flaskUrl } from "@/shared/api/flask.server";

interface RegisterPayload {
  number: string;
  password: string;
  full_name: string;
  role_name: string;
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== request.nextUrl.origin) {
    return fail("Недопустимый источник запроса", 403);
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().includes("application/json")) {
    return fail("Ожидается JSON", 415);
  }

  let body: unknown;

  try {
    const raw = await request.text();

    if (raw.length > 8192) {
      return fail("Слишком большой запрос", 413);
    }

    body = JSON.parse(raw);
  } catch {
    return fail("Некорректный JSON", 400);
  }

  if (!isRecord(body)) {
    return fail("Некорректные данные регистрации", 400);
  }

  const { number, password, full_name, role_name } = body;

  if (
    typeof number !== "string" ||
    typeof password !== "string" ||
    typeof full_name !== "string" ||
    typeof role_name !== "string"
  ) {
    return fail("Заполните обязательные поля", 400);
  }

  const payload: RegisterPayload = {
    number: number.trim(),
    password,
    full_name: full_name.trim(),
    role_name: role_name.trim(),
  };

  if (
    !payload.number ||
    !payload.password ||
    !payload.full_name ||
    !payload.role_name
  ) {
    return fail("Заполните обязательные поля", 400);
  }

  try {
    const upstream = await fetch(flaskUrl("auth/register"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      return fail("Неожиданный ответ Flask", 502);
    }

    const responseType = upstream.headers.get("content-type") ?? "";

    if (!responseType.includes("application/json")) {
      return fail("Некорректный ответ Flask", 502);
    }

    const data: unknown = await upstream.json();

    if (!isRecord(data)) {
      return fail("Некорректные данные Flask", 502);
    }

    if (!upstream.ok) {
      return fail(
        typeof data.error === "string" ? data.error : "Ошибка регистрации",
        upstream.status >= 500 ? 502 : upstream.status,
      );
    }

    if (upstream.status === 202 && data.pending === true) {
      return NextResponse.json(
        {
          pending: true,
          message:
            typeof data.message === "string"
              ? data.message
              : "Регистрация ожидает подтверждения",
        },
        { status: 202 },
      );
    }

    if (
      upstream.status !== 201 ||
      typeof data.token !== "string" ||
      !data.token
    ) {
      return fail("Некорректный ответ регистрации", 502);
    }

    const response = NextResponse.json(
      {
        success: true,
        pending: false,
      },
      { status: 201 },
    );

    response.cookies.set("pantera_session", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch {
    return fail("Сервер регистрации недоступен", 502);
  }
}
