import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PageItem = number | "ellipsis-left" | "ellipsis-right";

function buildPageList(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-right", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis-left",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis-left",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-right",
    totalPages,
  ];
}

interface PaginationProps {
  page: number;
  totalPages: number;
  getHref: (page: number) => string;
}

export function Pagination({ page, totalPages, getHref }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = buildPageList(page, totalPages);

  const baseClass =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-bold transition";

  return (
    <nav
      aria-label="Навигация по страницам"
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm font-semibold text-slate-500">
        Страница <span className="font-black text-slate-900">{page}</span> из{" "}
        <span className="font-black text-slate-900">{totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {page > 1 ? (
          <Link
            href={getHref(page - 1)}
            aria-label="Предыдущая страница"
            className={`${baseClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${baseClass} border-slate-200 opacity-35`}
          >
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}

        {pages.map((item) =>
          typeof item === "string" ? (
            <span
              key={item}
              className="flex h-10 w-8 items-center justify-center text-sm font-bold text-slate-400"
            >
              …
            </span>
          ) : (
            <Link
              key={item}
              href={getHref(item)}
              aria-label={`Страница ${item}`}
              aria-current={item === page ? "page" : undefined}
              className={`${baseClass} ${
                item === page
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item}
            </Link>
          ),
        )}

        {page < totalPages ? (
          <Link
            href={getHref(page + 1)}
            aria-label="Следующая страница"
            className={`${baseClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${baseClass} border-slate-200 opacity-35`}
          >
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
