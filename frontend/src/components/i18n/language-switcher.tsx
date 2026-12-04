"use client";

import NextLink from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { useUi } from "@/components/layout/ui-store";
import { useDict, useLang } from "@/lib/i18n/client";
import { LOCALE_COOKIE, LOCALE_LABELS, LOCALES, switchLocalePath, type Locale } from "@/lib/i18n/locales";

/** Mémorise le choix (un an) ; aucune redirection automatique n'en dépend, le chemin fait foi. */
function rememberLocale(lang: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Lien vers la même page dans une autre langue. Le chemin vient de l'état d'interface (sans préfixe) ; la requête
 * (?sort=…) et l'ancre sont ajoutées au clic, pour garder filtres et tri.
 */
function useSwitch() {
  const { pathname } = useUi();
  const router = useRouter();
  const path = pathname || "/";
  const hrefFor = (lang: Locale) => switchLocalePath(path, lang);
  const go = (e: React.MouseEvent, lang: Locale) => {
    rememberLocale(lang);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    router.push(`${hrefFor(lang)}${window.location.search}${window.location.hash}`);
  };
  return { hrefFor, go };
}

/**
 * Sélecteur de langue compact (« FR ▾ ») : bouton + liste de liens (motif « disclosure »).
 * Clavier : Entrée / Espace / ↓ ouvrent et placent le focus sur la langue courante, ↑ / ↓ / Début / Fin parcourent,
 * Échap referme et rend le focus au bouton ; un clic à l'extérieur referme.
 * tone « dark » : sur fond clair (en-tête) ; « light » : sur fond sombre (pied de page, ouverture vers le haut).
 */
const langItems = (root: HTMLElement | null) => Array.from(root?.querySelectorAll<HTMLAnchorElement>("[data-lang-item]") ?? []);
const focusLangItem = (root: HTMLElement | null, index: number) => {
  const list = langItems(root);
  list[(index + list.length) % list.length]?.focus();
};

export function LanguageMenu({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const lang = useLang();
  const d = useDict();
  const { hrefFor, go } = useSwitch();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const items = () => langItems(root.current);
  const focusItem = (index: number) => focusLangItem(root.current, index);

  useEffect(() => {
    if (!open) return;
    const current = langItems(root.current).findIndex((a) => a.getAttribute("hreflang") === lang);
    focusLangItem(root.current, current < 0 ? 0 : current);
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, lang]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" && e.target === button.current) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(index + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem(index - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(list.length - 1);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const light = tone === "light";

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${d.language.choose} – ${d.language.current.replace("{language}", LOCALE_LABELS[lang])}`}
        onClick={() => setOpen((o) => !o)}
        className={`type-nav inline-flex h-11 items-center gap-1 px-2 transition-colors duration-150 ${
          light ? "text-white/80 hover:text-white" : "text-fg hover:text-navy-700"
        }`}
      >
        <span aria-hidden="true">{lang.toUpperCase()}</span>
        <Icon name="chevron-down" size={14} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        id={listId}
        hidden={!open}
        aria-label={d.language.label}
        className={`myca-panel-in absolute z-50 min-w-48 border py-2 ${
          light
            ? "right-0 bottom-full mb-2 border-white/15 bg-navy-950 text-white shadow-2xl md:right-auto md:left-0"
            : "top-full right-0 mt-px border-line bg-surface text-fg shadow-[0_24px_40px_-24px_rgb(15_27_53/0.4)]"
        }`}
      >
        {LOCALES.map((l) => {
          const current = l === lang;
          return (
            <li key={l}>
              <NextLink
                data-lang-item=""
                href={hrefFor(l)}
                hrefLang={l}
                lang={l}
                aria-current={current ? "true" : undefined}
                onClick={(e) => {
                  setOpen(false);
                  go(e, l);
                }}
                className={`flex min-h-11 items-center justify-between gap-6 px-4 text-sm transition-colors duration-150 focus-visible:outline-offset-[-2px] ${
                  light
                    ? `hover:bg-white/10 ${current ? "font-semibold text-white" : "text-white/75"}`
                    : `hover:bg-surface-subtle ${current ? "font-semibold text-fg" : "text-fg-secondary"}`
                }`}
              >
                <span>{LOCALE_LABELS[l]}</span>
                <span className="flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase opacity-70">
                  {l}
                  {current && <Icon name="check" size={14} />}
                </span>
              </NextLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Liste des langues à plat (menu mobile) : liens directs, la langue courante est marquée. */
export function LanguageList({ className = "" }: { className?: string }) {
  const lang = useLang();
  const d = useDict();
  const { hrefFor, go } = useSwitch();
  return (
    <nav aria-label={d.language.label} className={className}>
      <ul className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {LOCALES.map((l) => {
          const current = l === lang;
          return (
            <li key={l} className="bg-surface">
              <NextLink
                href={hrefFor(l)}
                hrefLang={l}
                lang={l}
                aria-current={current ? "true" : undefined}
                onClick={(e) => go(e, l)}
                className={`flex min-h-11 items-center justify-between gap-2 px-3 text-[14px] ${
                  current ? "font-semibold text-fg" : "text-fg-secondary hover:text-fg"
                }`}
              >
                {LOCALE_LABELS[l]}
                {current && <Icon name="check" size={14} />}
              </NextLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
