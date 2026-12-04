"use client";

import Link from "@/components/i18n/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { useUi } from "./ui-store";
import { useI18n, useLocaleRouter } from "@/lib/i18n/client";

type Suggestion = {
  products: { name: string; url_key: string; image: string | null; price: number }[];
  categories: { name: string; url_path: string }[];
  total: number;
};


/**
 * Panneau de recherche sous l'en-tête, avec autocomplétion (combobox ARIA) :
 * ↑/↓ parcourt les suggestions, Entrée ouvre la suggestion active ou la page de résultats, Échap ferme.
 */
export function SearchPanel() {
  const { searchOpen, setSearchOpen } = useUi();
  const router = useLocaleRouter();
  const { d, lang, money, tn } = useI18n();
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
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&lang=${lang}`, { signal: ctrl.signal });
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
  }, [q, lang]);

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
    <div className="myca-panel-in absolute inset-x-0 top-full z-30 max-h-[calc(100dvh-7rem)] overflow-y-auto border-b border-line bg-surface text-fg shadow-[0_32px_48px_-32px_rgb(15_27_53/0.4)]">
      <div className="mx-auto max-w-3xl px-5 pt-5 pb-7 md:pt-8 md:pb-10">
        <form role="search" onSubmit={submit} className="flex items-center gap-3">
          <label className="relative flex-1">
            <span className="sr-only">{d.search.label}</span>
            <Icon name="search" size={22} className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-fg" />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={d.search.placeholder}
              role="combobox"
              aria-expanded={options.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? optionId(active) : undefined}
              autoComplete="off"
              className="h-14 w-full border-0 border-b border-line-strong bg-transparent ps-9 pe-2 text-lg outline-none placeholder:text-fg-muted focus:border-navy-900 md:text-xl"
            />
          </label>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="inline-flex size-12 shrink-0 items-center justify-center text-fg hover:text-navy-700"
            aria-label={d.search.close}
          >
            <Icon name="x" size={22} />
          </button>
        </form>

        <div id={listId} role="listbox" aria-label={d.search.suggestions} className="mt-6">
          {!data && (
            <div>
              <p className="type-overline mb-3 text-fg-muted">{d.search.popular}</p>
              <div className="flex flex-wrap gap-2">
                {d.search.popularTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQ(term)}
                    className="type-nav inline-flex h-11 items-center border border-line px-4 text-fg-secondary transition-colors hover:border-fg hover:text-fg"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {data && options.length === 0 && (
            <p className="text-sm text-fg-secondary">{d.search.noResult.replace("{q}", q.trim())}</p>
          )}

          {cats.length > 0 && (
            <div className="mb-4">
              <p className="type-overline mb-2 text-fg-muted">{d.search.categories}</p>
              {cats.map((c, i) => (
                <Link
                  key={c.url_path}
                  id={optionId(i)}
                  role="option"
                  aria-selected={active === i}
                  href={`/${c.url_path}`}
                  className={`flex min-h-11 items-center gap-3 px-2 text-sm font-medium ${active === i ? "bg-surface-subtle" : "hover:bg-surface-subtle"}`}
                >
                  <Icon name="layers" size={16} className="text-fg-muted" />
                  {c.name}
                </Link>
              ))}
            </div>
          )}

          {(data?.products.length ?? 0) > 0 && (
            <div>
              <p className="type-overline mb-2 text-fg-muted">{d.search.products}</p>
              {data!.products.map((p, j) => {
                const i = cats.length + j;
                return (
                  <Link
                    key={p.url_key}
                    id={optionId(i)}
                    role="option"
                    aria-selected={active === i}
                    href={`/${p.url_key}`}
                    className={`flex items-center gap-4 p-2 ${active === i ? "bg-surface-subtle" : "hover:bg-surface-subtle"}`}
                  >
                    <span className="media-frame size-14 shrink-0">
                      {p.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt="" width={56} height={56} className="media-cover" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                    <span className="text-sm font-semibold tabular-nums">{money(p.price)}</span>
                  </Link>
                );
              })}
              <Link
                href={`/recherche?q=${encodeURIComponent(q.trim())}`}
                className="btn-link mt-3 text-fg"
              >
                <span>{tn(d.search.seeResults, data!.total)}</span> <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
