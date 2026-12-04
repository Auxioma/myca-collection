"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { useUi } from "./ui-store";

type Suggestion = {
  products: { name: string; url_key: string; image: string | null; price: number }[];
  categories: { name: string; url_path: string }[];
  total: number;
};

const POPULAR = ["Polo", "Tee-shirt", "Casquette", "España"];
const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

/**
 * Panneau de recherche sous l'en-tête, avec autocomplétion (combobox ARIA) :
 * ↑/↓ parcourt les suggestions, Entrée ouvre la suggestion active ou la page de résultats, Échap ferme.
 */
export function SearchPanel() {
  const { searchOpen, setSearchOpen } = useUi();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [q, setQ] = useState("");
  const [result, setResult] = useState<{ term: string; data: Suggestion } | null>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (searchOpen) requestAnimationFrame(() => input.current?.focus());
  }, [searchOpen]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        setResult({ term, data: await res.json() });
        setActive(-1);
      } catch {
        /* requête annulée */
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  if (!searchOpen) return null;

  // Suggestions affichées seulement si elles correspondent à la saisie actuelle.
  const data = q.trim().length >= 2 && result?.term === q.trim() ? result.data : null;

  const options = [
    ...(data?.categories ?? []).map((c) => ({ key: `c-${c.url_path}`, href: `/${c.url_path}` })),
    ...(data?.products ?? []).map((p) => ({ key: `p-${p.url_key}`, href: `/${p.url_key}` })),
  ];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && options[active]) {
      router.push(options[active].href);
      return;
    }
    if (q.trim()) router.push(`/recherche?q=${encodeURIComponent(q.trim())}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  const optionId = (i: number) => `${listId}-${i}`;
  const cats = data?.categories ?? [];

  return (
    <div className="absolute inset-x-0 top-full z-30 border-t border-line bg-surface text-fg shadow-card">
      <div className="mx-auto max-w-3xl px-4 py-4 md:py-6">
        <form role="search" onSubmit={submit} className="flex items-center gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Rechercher un produit</span>
            <Icon name="search" size={20} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-muted" />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Polo, tee-shirt, collection…"
              role="combobox"
              aria-expanded={options.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? optionId(active) : undefined}
              autoComplete="off"
              className="h-12 w-full rounded-md border border-line-strong bg-surface ps-10 pe-3 text-base outline-none focus:border-fg"
            />
          </label>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="inline-flex size-12 items-center justify-center rounded-md hover:bg-surface-subtle"
            aria-label="Fermer la recherche"
          >
            <Icon name="x" size={22} />
          </button>
        </form>

        <div id={listId} role="listbox" aria-label="Suggestions" className="mt-4">
          {!data && (
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-fg-muted uppercase">Recherches populaires</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQ(term)}
                    className="rounded-pill border border-line px-3 py-1.5 text-sm hover:border-fg"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {data && options.length === 0 && (
            <p className="text-sm text-fg-secondary">Aucun résultat pour « {q.trim()} ».</p>
          )}

          {cats.length > 0 && (
            <div className="mb-4">
              <p className="mb-1 text-xs font-semibold tracking-wider text-fg-muted uppercase">Catégories</p>
              {cats.map((c, i) => (
                <Link
                  key={c.url_path}
                  id={optionId(i)}
                  role="option"
                  aria-selected={active === i}
                  href={`/${c.url_path}`}
                  className={`flex min-h-10 items-center gap-2 rounded-md px-2 text-sm ${active === i ? "bg-surface-subtle" : "hover:bg-surface-subtle"}`}
                >
                  <Icon name="layers" size={16} className="text-fg-muted" />
                  {c.name}
                </Link>
              ))}
            </div>
          )}

          {(data?.products.length ?? 0) > 0 && (
            <div>
              <p className="mb-1 text-xs font-semibold tracking-wider text-fg-muted uppercase">Produits</p>
              {data!.products.map((p, j) => {
                const i = cats.length + j;
                return (
                  <Link
                    key={p.url_key}
                    id={optionId(i)}
                    role="option"
                    aria-selected={active === i}
                    href={`/${p.url_key}`}
                    className={`flex items-center gap-3 rounded-md p-2 ${active === i ? "bg-surface-subtle" : "hover:bg-surface-subtle"}`}
                  >
                    <span className="size-12 shrink-0 overflow-hidden rounded-md bg-surface-subtle">
                      {p.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt="" width={48} height={48} className="size-full object-cover" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                    <span className="text-sm font-semibold tabular-nums">{euro.format(p.price)}</span>
                  </Link>
                );
              })}
              <Link
                href={`/recherche?q=${encodeURIComponent(q.trim())}`}
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
              >
                Voir les {data!.total} résultats <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
