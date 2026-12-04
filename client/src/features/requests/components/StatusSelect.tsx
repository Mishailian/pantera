"use client";

import { useState } from "react";
import { Check, LoaderCircle } from "lucide-react";

import type { StatusMeta } from "../api/request-catalog.api";
import { useChangeRequestItemStatusMutation } from "../api/request-item-status.api";

interface StatusSelectProps {
  itemId: number;
  requestId: number;
  value: string;
  statuses: Record<string, StatusMeta>;
  disabled?: boolean;
}

function readError(error: unknown): string {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;

    if (
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof data.error === "string"
    ) {
      return data.error;
    }
  }

  return "Не удалось сохранить статус позиции";
}

export function StatusSelect({
  itemId,
  requestId,
  value,
  statuses,
  disabled = false,
}: StatusSelectProps) {
  const [selected, setSelected] = useState(value);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [changeStatus, { isLoading }] = useChangeRequestItemStatusMutation();

  const options = Object.entries(statuses);

  const currentValue = options.some(([code]) => code === selected)
    ? selected
    : value;

  const hasChanges = currentValue !== value;

  async function save() {
    if (disabled || isLoading || !hasChanges) {
      return;
    }

    setError("");
    setSuccess(false);

    try {
      await changeStatus({
        itemId,
        requestId,
        workStatus: currentValue,
      }).unwrap();

      setSuccess(true);
    } catch (cause) {
      setError(readError(cause));
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Статус позиции"
          value={currentValue}
          disabled={disabled || isLoading || options.length === 0}
          onChange={(event) => {
            setSelected(event.target.value);
            setError("");
            setSuccess(false);
          }}
          className="min-h-10 max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {!statuses[value] && <option value={value}>{value}</option>}

          {options.map(([code, metadata]) => (
            <option key={code} value={code}>
              {metadata.label}
            </option>
          ))}
        </select>

        {hasChanges && (
          <button
            type="button"
            onClick={save}
            disabled={isLoading || disabled}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            {isLoading ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}

            {isLoading ? "Сохраняем..." : "Сохранить"}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      {success && !hasChanges && (
        <p role="status" className="text-xs font-medium text-emerald-700">
          Статус сохранён
        </p>
      )}
    </div>
  );
}
