"use client";

import Link from "@/components/i18n/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Aggregation } from "@/lib/catalog";
import { Icon } from "@/components/icon";
import { useDict, useI18n } from "@/lib/i18n/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/fr";

/** Codes d'agrégation non proposés comme filtres (la navigation par catégorie passe par les puces). */
const HIDDEN = new Set(["category_uid", "category_id"]);
/** Paramètres d'URL qui ne sont pas des filtres. */
const NOT_FILTERS = new Set(["sort", "p", "q"]);

const SORTS = ["position", "price_asc", "price_desc", "name"] as const;

const groupLabel = (a: Aggregation, d: Dictionary) => (a.label === "Category" ? d.catalog.category : a.label);
/** Libellé d'option ; tranche de prix Magento « 70-80 » mise au format monétaire de la langue (70,00 € – 80,00 €). */
const optionLabel = (code: string, label: string, money: (v: number) => string) => {
  if (code !== "price") return label;
  const bounds = label.split("-").map((v) => v.trim());
  return bounds.every((v) => v !== "" && Number.isFinite(Number(v))) ? bounds.map((v) => money(Number(v))).join(" – ") : label;
};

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

function useClearHref() {
  const pathname = usePathname();
  const q = useSearchParams().get("q");
  return q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname;
}

function useActiveCount() {
  const params = useSearchParams();
  return [...params.keys()].filter((k) => !NOT_FILTERS.has(k)).length;
}

function useSetSort() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === "position") next.delete("sort");
    else next.set("sort", value);
    next.delete("p");
    router.push(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };
}

/* --------------------------------------------------------------- Filtres */

function FilterGroups({ aggregations }: { aggregations: Aggregation[] }) {
  const { d, money } = useI18n();
  const params = useSearchParams();
  const toggleHref = useToggleHref();

  return (
    <div className="flex flex-col divide-y divide-line border-b border-line">
      {aggregations
        .filter((a) => !HIDDEN.has(a.attribute_code) && a.options.length > 0)
        .map((a) => {
          const selected = (params.get(a.attribute_code) ?? "").split(",").filter(Boolean);
          const isSize = a.attribute_code === "myca_size";
          return (
            <details key={a.attribute_code} open className="group">
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 py-3 [&::-webkit-details-marker]:hidden">
                <span className="type-nav text-fg">
                  {groupLabel(a, d)}
                  {selected.length > 0 && <span className="ms-1.5 text-accent-text tabular-nums">({selected.length})</span>}
                </span>
                <Icon name="chevron-down" size={16} className="text-fg-muted transition-transform duration-300 ease-premium group-open:rotate-180" />
              </summary>
              <ul className={`pb-5 ${isSize ? "flex flex-wrap gap-2" : "flex flex-col"}`}>
                {a.options.map((o) => {
                  const on = selected.includes(o.value);
                  const label = optionLabel(a.attribute_code, o.label, money);
                  if (isSize) {
                    return (
                      <li key={o.value}>
                        <Link
                          href={toggleHref(a.attribute_code, o.value)}
                          scroll={false}
                          aria-pressed={on}
                          className={`inline-flex size-11 items-center justify-center border text-[13px] font-medium transition-colors duration-200 ${on ? "border-fg bg-fg text-white" : "border-line text-fg hover:border-fg"}`}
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
                        className="group/opt flex min-h-11 items-center gap-3 text-sm text-fg-secondary transition-colors duration-200 hover:text-fg aria-pressed:text-fg"
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center border transition-colors duration-200 ${on ? "border-fg bg-fg text-white" : "border-line-strong group-hover/opt:border-fg"}`}
                        >
                          {on && <Icon name="check" size={11} strokeWidth={3} />}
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

/** Puces des filtres actifs (retrait un par un) et « Tout effacer ». */
function ActiveFilters({ aggregations, className = "" }: { aggregations: Aggregation[]; className?: string }) {
  const { d, money } = useI18n();
  const params = useSearchParams();
  const toggleHref = useToggleHref();
  const clearHref = useClearHref();
  const chips = [...params.entries()]
    .filter(([k]) => !NOT_FILTERS.has(k))
    .flatMap(([code, raw]) => {
      const agg = aggregations.find((a) => a.attribute_code === code);
      return raw.split(",").filter(Boolean).map((value) => {
        const opt = agg?.options.find((o) => o.value === value);
        return {
          code,
          value,
          label: optionLabel(code, opt ? opt.label : value.replace("_", "-"), money),
          group: agg ? groupLabel(agg, d) : code,
        };
      });
    });
  if (!chips.length) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <ul className="contents" aria-label={d.catalog.activeFilters}>
        {chips.map((c) => (
          <li key={`${c.code}-${c.value}`}>
            <Link
              href={toggleHref(c.code, c.value)}
              scroll={false}
              aria-label={d.catalog.removeFilter.replace("{group}", c.group).replace("{label}", c.label)}
              className="inline-flex min-h-9 items-center gap-2 bg-gray-100 ps-3 pe-2 text-[13px] text-fg transition-colors duration-200 hover:bg-gray-200"
            >
              {c.label}
              <Icon name="x" size={14} className="text-fg-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href={clearHref} scroll={false} className="ms-1 inline-flex min-h-9 items-center text-[13px] font-medium text-fg">
        <span className="link-underline">{d.catalog.clearAll}</span>
      </Link>
    </div>
  );
}

/* --------------------------------------------------------------- Tri */

function SortSelect() {
  const d = useDict();
  const params = useSearchParams();
  const setSort = useSetSort();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-fg-muted">{d.catalog.sortBy}</span>
      <span className="relative">
        <select
          value={params.get("sort") ?? "position"}
          onChange={(e) => setSort(e.target.value)}
          className="min-h-11 cursor-pointer appearance-none bg-transparent ps-1 pe-7 text-sm font-medium text-fg"
        >
          {SORTS.map((v) => (
            <option key={v} value={v}>{d.catalog.sorts[v]}</option>
          ))}
        </select>
        <Icon name="chevron-down" size={16} className="pointer-events-none absolute end-0 top-1/2 -translate-y-1/2 text-fg-muted" />
      </span>
    </label>
  );
}

function SortOptions() {
  const d = useDict();
  const params = useSearchParams();
  const setSort = useSetSort();
  const current = params.get("sort") ?? "position";
  return (
    <fieldset className="border-b border-line pb-4">
      <legend className="type-nav flex min-h-13 items-center text-fg">{d.catalog.sortBy}</legend>
      <div className="flex flex-col">
        {SORTS.map((v) => (
          <label key={v} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-fg-secondary has-checked:text-fg">
            <input
              type="radio"
              name="sort"
              value={v}
              checked={current === v}
              onChange={() => setSort(v)}
              className="peer sr-only"
            />
            <span
              className="flex size-4 items-center justify-center rounded-full border border-line-strong peer-checked:border-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
              aria-hidden="true"
            >
              <span className={`size-2 rounded-full ${current === v ? "bg-fg" : ""}`} />
            </span>
            {d.catalog.sorts[v]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* --------------------------------------------------------------- Mise en page */

/**
 * Liste de produits avec ses commandes. ≥ 1024 px : colonne de filtres (groupes repliables) et barre « N produits /
 * Trier par ». < 1024 px : barre collante « Filtrer & trier » qui ouvre un panneau (dialogue modal natif : focus
 * piégé, Échap, retour du focus sur le bouton) ; le panneau reste ouvert pendant qu'on coche, « Voir N produits »
 * le referme. Les filtres et le tri produisent les mêmes URL qu'avant la refonte.
 */
export function ListingLayout({
  aggregations,
  total,
  children,
}: {
  aggregations: Aggregation[];
  total: number;
  children: React.ReactNode;
}) {
  const { d, tn } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const clearHref = useClearHref();
  const activeCount = useActiveCount();
  const [top, setTop] = useState(0);

  // La barre mobile se colle sous l'en-tête (collant lui aussi) : on suit sa hauteur réelle.
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const ro = new ResizeObserver(() => setTop(header.getBoundingClientRect().height));
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  const close = () => dialog.current?.close();

  return (
    <>
      <div
        style={{ top }}
        className="sticky z-20 -mx-4 mt-4 flex items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-1.5 backdrop-blur-sm md:-mx-10 md:px-10 lg:hidden"
      >
        <button
          ref={trigger}
          type="button"
          onClick={() => dialog.current?.showModal()}
          aria-haspopup="dialog"
          className="type-nav inline-flex min-h-11 items-center gap-2.5 text-fg"
        >
          <Icon name="sliders" size={18} />
          {d.catalog.filterAndSort}
          {activeCount > 0 && (
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-fg text-[10px] tracking-normal text-white tabular-nums">
              {activeCount}
            </span>
          )}
        </button>
        <p className="type-small text-fg-muted tabular-nums" aria-live="polite">{tn(d.catalog.products, total)}</p>
      </div>

      <div className="grid gap-x-12 pt-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:pt-10 xl:gap-x-16">
        <aside className="hidden lg:block" aria-label={d.catalog.filters}>
          <p className="type-overline border-b border-line pb-4 text-fg-muted">{d.catalog.filter}</p>
          <FilterGroups aggregations={aggregations} />
        </aside>

        <div className="min-w-0">
          <div className="hidden items-center justify-between gap-4 border-b border-line pb-3 lg:flex">
            <p className="type-small text-fg-secondary tabular-nums" aria-live="polite">{tn(d.catalog.products, total)}</p>
            <SortSelect />
          </div>
          <ActiveFilters aggregations={aggregations} className="mb-6 lg:mt-5 lg:mb-8" />
          {children}
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="filters-title"
        onClick={(e) => e.target === dialog.current && close()}
        onClose={() => trigger.current?.focus()}
        className="myca-sheet m-0 ms-auto h-dvh max-h-dvh w-full max-w-md flex-col bg-surface p-0 text-fg backdrop:bg-navy-950/50 open:flex"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2">
          <div>
            <p id="filters-title" className="type-nav text-fg">{d.catalog.filterAndSort}</p>
            <p className="type-small text-fg-muted">
              {activeCount > 0 ? tn(d.catalog.activeCount, activeCount) : d.catalog.noActiveFilter}
            </p>
          </div>
          <button type="button" onClick={close} aria-label={d.catalog.closeFilters} className="-me-2 inline-flex size-11 items-center justify-center text-fg">
            <Icon name="x" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5">
          <SortOptions />
          <ActiveFilters aggregations={aggregations} className="pt-4" />
          <FilterGroups aggregations={aggregations} />
        </div>
        <div className="grid grid-cols-2 gap-3 border-t border-line px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <Link
            href={clearHref}
            scroll={false}
            aria-disabled={activeCount === 0}
            tabIndex={activeCount === 0 ? -1 : undefined}
            className="btn btn-outline px-3"
          >
            {d.catalog.clearAll}
          </Link>
          <button type="button" onClick={close} className="btn btn-primary px-3">
            {tn(d.catalog.showProducts, total)}
          </button>
        </div>
      </dialog>
    </>
  );
}
