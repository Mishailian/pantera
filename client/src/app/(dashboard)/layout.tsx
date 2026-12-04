import type { ReactNode } from "react";
import { NotificationCenter } from "@/features/notifications/components/NotificationCenter";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { getSessionStatus } from "@/features/auth/api/getSession.server";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const status = await getSessionStatus();

  if (status === "unauthenticated") {
    redirect("/auth");
  }

  return <DashboardShell>{children}</DashboardShell>;
}
