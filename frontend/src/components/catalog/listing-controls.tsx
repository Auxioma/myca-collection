"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Aggregation } from "@/lib/catalog";
import { Icon } from "@/components/icon";

/** Codes d'agrégation non proposés comme filtres (la navigation par catégorie passe par les puces). */
const HIDDEN = new Set(["category_uid", "category_id"]);

const SORTS: [string, string][] = [
  ["position", "Pertinence"],
  ["price_asc", "Prix croissant"],
  ["price_desc", "Prix décroissant"],
  ["name", "Nom A → Z"],
];

function useToggleHref() {
  const pathname = usePathname();
  const params = useSearchParams();
  return (code: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    const current = (next.get(code) ?? "").split(",").filter(Boolean);
    const values = code === "price"
      ? (current.includes(value) ? [] : [value])
      : current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    if (values.length) next.set(code, values.join(","));
    else next.delete(code);
    next.delete("p");
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };
}

function FilterGroups({ aggregations }: { aggregations: Aggregation[] }) {
  const params = useSearchParams();
  const toggleHref = useToggleHref();

  return (
    <div className="flex flex-col divide-y divide-line">
      {aggregations
        .filter((a) => !HIDDEN.has(a.attribute_code) && a.options.length > 0)
        .map((a) => {
          const selected = (params.get(a.attribute_code) ?? "").split(",");
          return (
            <details key={a.attribute_code} open className="group py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
                {a.label === "Category" ? "Catégorie" : a.label}
                <Icon name="chevron-down" size={16} className="transition-transform group-open:rotate-180" />
              </summary>
              <ul className={`mt-2.5 ${a.attribute_code === "myca_size" ? "flex flex-wrap gap-1.5" : "flex flex-col gap-1"}`}>
                {a.options.map((o) => {
                  const on = selected.includes(o.value);
                  const label = a.attribute_code === "price" ? o.label.replace("-", " – ") + " €" : o.label;
                  if (a.attribute_code === "myca_size") {
                    return (
                      <li key={o.value}>
                        <Link
                          href={toggleHref(a.attribute_code, o.value)}
                          scroll={false}
                          aria-pressed={on}
                          className={`inline-flex min-h-9 min-w-11 items-center justify-center rounded-md border px-2 text-sm ${on ? "border-fg bg-fg text-white" : "border-line-strong hover:border-fg"}`}
                        >
                          {label}
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={o.value}>
                      <Link
                        href={toggleHref(a.attribute_code, o.value)}
                        scroll={false}
                        aria-pressed={on}
                        className="flex min-h-9 items-center gap-2.5 rounded-md px-1 text-sm hover:bg-surface-subtle"
                      >
                        <span className={`flex size-4.5 shrink-0 items-center justify-center rounded border ${on ? "border-fg bg-fg text-white" : "border-line-strong"}`}>
                          {on && <Icon name="check" size={12} strokeWidth={3} />}
                        </span>
                        <span className="flex-1">{label}</span>
                        <span className="text-xs text-fg-muted tabular-nums">{o.count}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
    </div>
  );
}

/** Filtres : colonne latérale en desktop, panneau plein écran en mobile. Tri en liste déroulante. */
function useClearHref() {
  const pathname = usePathname();
  const q = useSearchParams().get("q");
  return q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname;
}

export function ListingControls({ aggregations, total }: { aggregations: Aggregation[]; total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const dialog = useRef<HTMLDialogElement>(null);
  const clearHref = useClearHref();
  const activeCount = [...params.keys()].filter((k) => k !== "sort" && k !== "p" && k !== "q").length;

  useEffect(() => dialog.current?.close(), [params]);

  const setSort = (value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === "position") next.delete("sort");
    else next.set("sort", value);
    next.delete("p");
    router.push(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-line-strong px-3 text-sm font-semibold lg:hidden"
        >
          <Icon name="sliders" size={18} />
          Filtres{activeCount > 0 && ` (${activeCount})`}
        </button>
        <p className="hidden text-sm text-fg-secondary lg:block" aria-live="polite">
          {total} produit{total > 1 ? "s" : ""}
        </p>
        <label className="flex items-center gap-2 text-sm">
          <span className="hidden text-fg-secondary sm:inline">Trier par</span>
          <select
            value={params.get("sort") ?? "position"}
            onChange={(e) => setSort(e.target.value)}
            className="min-h-10 rounded-md border border-line-strong bg-surface px-2.5 text-sm"
          >
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </label>
      </div>

      <dialog
        ref={dialog}
        aria-label="Filtres"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-0 ms-auto h-dvh max-h-dvh w-[88vw] max-w-sm flex-col bg-surface p-0 backdrop:bg-navy-950/60 open:flex"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-base font-semibold">Filtres</p>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Fermer les filtres" className="inline-flex size-11 items-center justify-center rounded-md hover:bg-surface-subtle">
            <Icon name="x" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4">
          <FilterGroups aggregations={aggregations} />
        </div>
        <div className="flex gap-2 border-t border-line p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {activeCount > 0 && (
            <Link href={clearHref} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-line-strong text-sm font-semibold">
              Tout effacer
            </Link>
          )}
          <button type="button" onClick={() => dialog.current?.close()} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-fg text-sm font-semibold text-white">
            Voir {total} produit{total > 1 ? "s" : ""}
          </button>
        </div>
      </dialog>
    </>
  );
}

export function FilterSidebar({ aggregations }: { aggregations: Aggregation[] }) {
  const clearHref = useClearHref();
  const params = useSearchParams();
  const active = [...params.keys()].some((k) => k !== "sort" && k !== "p" && k !== "q");
  return (
    <aside className="hidden lg:block" aria-label="Filtres">
      <div className="mb-1 flex items-center justify-between">
        <p className="text-base font-semibold">Filtres</p>
        {active && (
          <Link href={clearHref} className="text-xs font-semibold underline">Tout effacer</Link>
        )}
      </div>
      <FilterGroups aggregations={aggregations} />
    </aside>
  );
}
