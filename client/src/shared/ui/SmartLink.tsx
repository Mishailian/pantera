
"use client";

import {
  ExternalLink,
} from "lucide-react";

type SmartLinkProps = {
  url: string;
  className?: string;
};

function parseHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());

    if (
      url.protocol !== "http:" &&
      url.protocol !== "https:"
    ) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

export function getShortLinkName(
  value: string,
): string {
  const url = parseHttpUrl(value);

  if (!url) return value;

  const segments = url.pathname
    .split("/")
    .filter(Boolean);

  const last = segments.at(-1);

  if (!last) return url.hostname;

  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

export function SmartLink({
  url,
  className = "",
}: SmartLinkProps) {
  const parsed = parseHttpUrl(url);

  if (!parsed) {
    return (
      <span className="break-all text-slate-500">
        {url}
      </span>
    );
  }

  return (
    <a
      href={parsed.href}
      target="_blank"
      rel="noopener noreferrer"
      title={url}
      className={
        "inline-flex max-w-full items-center gap-1 " +
        "align-middle text-indigo-600 underline " +
        "decoration-indigo-300 underline-offset-2 " +
        "hover:text-indigo-800 " +
        className
      }
    >
      <span className="min-w-0 max-w-[220px] truncate">
        {getShortLinkName(parsed.href)}
      </span>

      <ExternalLink
        size={13}
        className="shrink-0"
      />
    </a>
  );
}

