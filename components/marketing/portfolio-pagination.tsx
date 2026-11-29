"use client";

import { useRouter } from "nextjs-toploader/app";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { Locale } from "@/constants/locales";
import { publicPath } from "@/constants/routes";
import { getPaginationItems } from "@/lib/pagination-window";
import { cn } from "@/lib/utils";

type PortfolioPaginationLabels = {
  showing: string;
  previous: string;
  next: string;
};

/** Filters preserved across pages; empty/undefined values are dropped. */
type PortfolioPaginationFilters = Record<string, string | undefined>;

export const FOUNDERS_RESULTS_ID = "founders-results";

function pageHref(
  locale: Locale,
  page: number,
  filters: PortfolioPaginationFilters,
) {
  const base = publicPath(locale, "founders");
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function scrollToFoundersResults() {
  const el = document.getElementById(FOUNDERS_RESULTS_ID);
  if (!el) return;
  // After soft navigation paint — next frame is enough for the new page content.
  requestAnimationFrame(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

export function PortfolioPagination({
  locale,
  currentPage,
  totalPages,
  total,
  pageSize,
  labels,
  filters = {},
}: {
  locale: Locale;
  currentPage: number;
  totalPages: number;
  total: number;
  pageSize: number;
  labels: PortfolioPaginationLabels;
  filters?: PortfolioPaginationFilters;
}) {
  const router = useRouter();
  const from = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, total);
  const showing = labels.showing
    .replace("{from}", String(from))
    .replace("{to}", String(to))
    .replace("{total}", String(total));
  const pageItems = getPaginationItems(currentPage, totalPages);

  function goTo(page: number) {
    if (page === currentPage || page < 1 || page > totalPages) return;
    router.push(pageHref(locale, page, filters), { scroll: false });
    scrollToFoundersResults();
  }

  return (
    <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:justify-between">
      <p className="text-center text-sm text-muted-foreground sm:text-left">
        {showing}
      </p>

      {totalPages > 1 ? (
        <Pagination className="mx-0 w-auto">
          <PaginationContent className="flex-wrap justify-center gap-1">
            <PaginationItem>
              <PaginationPrevious
                href={
                  currentPage > 1
                    ? pageHref(locale, currentPage - 1, filters)
                    : undefined
                }
                scroll={false}
                text={labels.previous}
                aria-disabled={currentPage === 1}
                className={cn(
                  "min-h-11 min-w-11 sm:min-h-9 sm:min-w-9",
                  currentPage === 1 && "pointer-events-none opacity-50",
                )}
                onClick={(event) => {
                  if (currentPage <= 1) return;
                  event.preventDefault();
                  goTo(currentPage - 1);
                }}
              />
            </PaginationItem>

            {pageItems.map((item, index) =>
              item === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <PaginationLink
                    href={pageHref(locale, item, filters)}
                    scroll={false}
                    isActive={item === currentPage}
                    aria-label={`Page ${item} of ${totalPages}`}
                    className="size-11 min-w-11 sm:size-9 sm:min-w-9"
                    onClick={(event) => {
                      event.preventDefault();
                      goTo(item);
                    }}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            <PaginationItem>
              <PaginationNext
                href={
                  currentPage < totalPages
                    ? pageHref(locale, currentPage + 1, filters)
                    : undefined
                }
                scroll={false}
                text={labels.next}
                aria-disabled={currentPage === totalPages}
                className={cn(
                  "min-h-11 min-w-11 sm:min-h-9 sm:min-w-9",
                  currentPage === totalPages &&
                    "pointer-events-none opacity-50",
                )}
                onClick={(event) => {
                  if (currentPage >= totalPages) return;
                  event.preventDefault();
                  goTo(currentPage + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}
    </div>
  );
}
