import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { flaskUrl } from "@/shared/api/flask.server";

export async function GET() {
  const token = (await cookies()).get("pantera_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const response = await fetch(flaskUrl("users/me"), {
      headers: {
        Authorization: `Token ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Не удалось получить пользователя" },
        { status: response.status },
      );
    }

    const user: unknown = await response.json();

    return NextResponse.json(user, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Flask недоступен" }, { status: 502 });
  }
}
