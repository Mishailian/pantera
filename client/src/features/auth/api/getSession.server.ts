import "server-only";

import { cookies } from "next/headers";
import { flaskUrl } from "@/shared/api/flask.server";

export async function getSessionStatus(): Promise<
  "authenticated" | "unauthenticated"
> {
  const token = (await cookies()).get("pantera_session")?.value;

  if (!token) {
    return "unauthenticated";
  }

  let response: Response;

  try {
    response = await fetch(flaskUrl("users/me"), {
      headers: {
        Authorization: `Token ${token}`,
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error("Flask temporarily unavailable");
  }

  if (response.status === 401) {
    return "unauthenticated";
  }

  if (!response.ok) {
    throw new Error(`Session verification failed: ${response.status}`);
  }

  return "authenticated";
}
