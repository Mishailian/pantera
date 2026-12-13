
"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { LinkedText } from "@/shared/ui/LinkedText";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function RequestCommentFieldV2({
  value,
  onChange,
  placeholder = "Комментарий, ГОСТ, характеристики, ссылка...",
  disabled = false,
  className = "",
}: Props) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const hasContent = value.trim().length > 0;
  const expanded = !disabled && hasContent && (hovered || focused);

  return (
    <div
      className={[
        "relative min-h-[76px] min-w-0",
        expanded ? "z-50" : "z-0",
        className,
      ].join(" ")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className={[
          "absolute left-0 top-0 rounded-xl border bg-white",
          "transition-[width,box-shadow,border-color] duration-200",
          expanded
            ? "z-50 w-[min(640px,calc(100vw-3rem))] border-indigo-300 shadow-2xl"
            : "w-full border-slate-200 shadow-sm",
        ].join(" ")}
      >
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          rows={expanded ? 5 : 2}
          className={[
            "block w-full resize-none rounded-xl bg-transparent",
            "px-3 py-2.5 text-sm leading-5 text-slate-800",
            "outline-none placeholder:text-slate-400",
            "disabled:cursor-not-allowed disabled:opacity-50",
            expanded ? "min-h-28" : "h-[76px]",
          ].join(" ")}
        />

        {expanded && (
          <div className="space-y-2 border-t border-slate-100 bg-slate-50/80 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Link2 size={14} />
              Просмотр комментария
            </div>

            <LinkedText
              text={value}
              className="max-h-64 overflow-y-auto text-sm leading-6 text-slate-700"
            />
          </div>
        )}
      </div>
    </div>
  );
}

