import { NextRequest, NextResponse } from "next/server";
import { flaskUrl } from "@/shared/api/flask.server";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("number" in body) ||
    !("password" in body) ||
    typeof body.number !== "string" ||
    typeof body.password !== "string" ||
    !body.number.trim() ||
    !body.password
  ) {
    return NextResponse.json(
      { error: "Укажите номер и пароль" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(flaskUrl("auth/login"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        number: body.number,
        password: body.password,
      }),
      cache: "no-store",
    });

    const data: unknown = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, {
        status: response.status,
      });
    }

    if (
      !data ||
      typeof data !== "object" ||
      !("token" in data) ||
      typeof data.token !== "string" ||
      !data.token
    ) {
      return NextResponse.json(
        { error: "Некорректный ответ авторизации" },
        { status: 502 },
      );
    }

    const result = NextResponse.json({
      success: true,
    });

    result.cookies.set("pantera_session", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return result;
  } catch {
    return NextResponse.json(
      { error: "Сервер авторизации недоступен" },
      { status: 502 },
    );
  }
}
