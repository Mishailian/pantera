import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.FLASK_API_URL ?? "http://backend:5000/api/v1";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  const data = body as Record<string, unknown>;

  const number = typeof data.number === "string" ? data.number.trim() : "";

  const password = typeof data.password === "string" ? data.password : "";

  if (!number || !password) {
    return NextResponse.json(
      { error: "Введите номер и пароль" },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        number,
        password,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    const result: unknown = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      return NextResponse.json(
        result && typeof result === "object"
          ? result
          : { error: "Ошибка авторизации" },
        { status: upstream.status },
      );
    }

    if (
      !result ||
      typeof result !== "object" ||
      !("token" in result) ||
      typeof result.token !== "string" ||
      !result.token
    ) {
      return NextResponse.json(
        { error: "Сервер не вернул токен" },
        { status: 502 },
      );
    }

    const { token, ...safeResult } = result;

    const response = NextResponse.json(safeResult, { status: 200 });

    response.cookies.set("pantera_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login API error:", error);

    return NextResponse.json(
      { error: "Нет связи с сервером авторизации" },
      { status: 502 },
    );
  }
}
