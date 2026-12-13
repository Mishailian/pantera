import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      code: "PRODUCT_RESOLVER_NOT_CONNECTED",
      error: "Сервис обработки ссылок пока не подключён",
    },
    { status: 501 },
  );
}

