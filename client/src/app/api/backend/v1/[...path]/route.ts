import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { flaskUrl } from "@/shared/api/flask.server";

type Context = {
  params: Promise<{ path: string[] }>;
};

function isAllowedReadPath(path: string): boolean {
  return (
    path === "users/me" ||
    path === "requests" ||
    /^requests\/[1-9]\d*$/.test(path)
  );
}

export async function GET(request: NextRequest, context: Context) {
  const { path } = await context.params;

  const resource = path.join("/");

  if (!isAllowedReadPath(resource)) {
    return NextResponse.json(
      { error: "Endpoint not allowed" },
      { status: 404 },
    );
  }

  const token = (await cookies()).get("pantera_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const upstreamUrl = new URL(flaskUrl(`${resource}/`));

  if (resource === "requests") {
    const allowedParams = new Set([
      "page",
      "per_page",
      "status",
      "sort",
      "department",
      "assigned_to_id",
      "search",
      "search_field",
      "count",
    ]);

    for (const [key, value] of request.nextUrl.searchParams) {
      if (allowedParams.has(key)) {
        upstreamUrl.searchParams.append(key, value);
      }
    }
  }

  const url =
    resource === "requests" ? upstreamUrl.toString() : flaskUrl(resource);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Token ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    const contentType = response.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { error: "Invalid backend response" },
        { status: 502 },
      );
    }

    const data: unknown = await response.json();

    return NextResponse.json(data, {
      status: response.status,
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
