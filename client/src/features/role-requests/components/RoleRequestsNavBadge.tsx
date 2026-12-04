"use client";

import { useGetPendingRoleRequestsCountQuery } from "../api/role-requests-count.api";

interface RoleRequestsNavBadgeProps {
  pollingInterval?: number;
}

export function RoleRequestsNavBadge({
  pollingInterval = 30000,
}: RoleRequestsNavBadgeProps) {
  const { data, isError } = useGetPendingRoleRequestsCountQuery(undefined, {
    pollingInterval,
    skipPollingIfUnfocused: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  if (isError || !data || data.count <= 0) {
    return null;
  }

  const count = data.count;

  return (
    <span
      aria-label={`Ожидают согласования: ${count}`}
      title={`Ожидают согласования: ${count}`}
      className="inline-flex min-w-6 shrink-0 items-center justify-center rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold tabular-nums text-white"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
