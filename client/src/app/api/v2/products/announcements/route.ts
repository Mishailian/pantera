import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      code: "ANNOUNCEMENTS_NOT_CONNECTED",
      error: "Сервис уведомлений пока не подключён",
    },
    { status: 501 },
  );
}

export async function POST() {
  return NextResponse.json(
    {
      code: "ANNOUNCEMENTS_NOT_CONNECTED",
      error: "Публикация уведомлений пока недоступна",
    },
    { status: 501 },
  );
}

