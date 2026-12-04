import { NextResponse } from "next/server";

import { flaskUrl } from "@/shared/api/flask.server";

export async function GET() {
  try {
    const response = await fetch(flaskUrl("auth/registration-roles"), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Не удалось получить роли" },
        { status: 502 },
      );
    }

    const contentType = response.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { error: "Некорректный ответ Flask" },
        { status: 502 },
      );
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
      return NextResponse.json(
        { error: "Некорректный список ролей" },
        { status: 502 },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Flask недоступен" }, { status: 502 });
  }
}
