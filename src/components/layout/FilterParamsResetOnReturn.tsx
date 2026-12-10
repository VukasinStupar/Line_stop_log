"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { DOWNTIME_LIST_FILTER_FIELDS } from "@/domain/downtimeListFilters";

const FILTERED_PAGE_PATHS: ReadonlySet<string> = new Set(["/", "/summary"]);

export function FilterParamsResetOnReturn() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    const previousPathname = previousPathnameRef.current;
    previousPathnameRef.current = pathname;
    const isReturnToFilteredPage = previousPathname !== pathname && FILTERED_PAGE_PATHS.has(pathname);
    const hasFilterParams = DOWNTIME_LIST_FILTER_FIELDS.some((field) => searchParams.has(field));
    if (isReturnToFilteredPage && hasFilterParams) {
      router.replace(pathname, { scroll: false });
    }
  }, [pathname, searchParams, router]);

  return null;
}
