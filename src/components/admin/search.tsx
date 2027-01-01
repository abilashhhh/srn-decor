"use client";

import { Fragment, useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { useT } from "@/components/admin/i18n";
import { adminButton, input } from "@/components/admin/ui";
import { buildIndex, search } from "@/lib/admin/search";
import { cn } from "@/lib/utils";

export function SearchBox({ value, onChange, placeholder, autoFocus, onEnter }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean; onEnter?: () => void }) {
  const t = useT();
  return (
    <div role="search" className="no-print relative">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-fg-2" aria-hidden />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onEnter?.(); } }}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className={cn(input, "pr-11 pl-11 [&::-webkit-search-cancel-button]:hidden")}
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label={t("Clear")} className="absolute top-0 right-0 flex h-full w-11 items-center justify-center text-fg-2">
          <X className="size-5" />
        </button>
      )}
    </div>
  );
}

const PAGE = 60;

/**
 * A list you can search as you type, in English or Malayalam. The rows come
 * ready-made from the server; searching happens here on the phone, so it is
 * instant and keeps working if the connection drops.
 */
export function SearchList({ rows, placeholder, children, className }: {
  rows: { key: string | number; search: (string | null | undefined)[]; node: ReactNode }[];
  placeholder: string;
  /** Shown between the search box and the list (filters). */
  children?: ReactNode;
  className?: string;
}) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const asked = useDeferredValue(query);
  const indexed = useMemo(() => rows.map((row) => ({ row, index: buildIndex(row.search) })), [rows]);
  const found = useMemo(() => search(indexed, asked, (r) => r.index), [indexed, asked]);
  return (
    <>
      <div className="mb-3">
        <SearchBox value={query} onChange={(v) => { setQuery(v); setLimit(PAGE); }} placeholder={placeholder} />
      </div>
      {children}
      {found.length ? (
        <div className={className ?? "divide-y divide-hair overflow-hidden rounded-2xl border border-hair bg-surface"}>
          {found.slice(0, limit).map(({ row }) => (
            <Fragment key={row.key}>{row.node}</Fragment>
          ))}
        </div>
      ) : (
        <p role="status" className="rounded-2xl border border-dashed border-edge/60 px-4 py-8 text-center text-fg-2">
          {t("Nothing found.")}
        </p>
      )}
      {found.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 200)} className={adminButton({ variant: "secondary", className: "mt-3 w-full" })}>
          {t("Show more")} ({found.length - limit})
        </button>
      )}
    </>
  );
}
