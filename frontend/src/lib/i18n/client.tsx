"use client";

import { createContext, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "./dictionaries/fr";
import { formatDate, formatMoney, formatPriceIn, type Money } from "./format";
import { DEFAULT_LOCALE, localePath, type Locale } from "./locales";
import { t, tn, type Plural } from "./t";

type LocaleContext = { lang: Locale; dict: Partial<Dictionary> };

const Ctx = createContext<LocaleContext | null>(null);

/**
 * Langue et dictionnaire des composants client. Posé une fois dans la mise en page racine (espaces de noms de
 * l'habillage public, voir CLIENT_NAMESPACES) ; une page peut en ajouter d'autres avec <I18nScope> (fusion avec le
 * parent).
 */
export function LocaleProvider({
  lang,
  dict,
  children,
}: {
  lang: Locale;
  dict: Partial<Dictionary>;
  children: React.ReactNode;
}) {
  const parent = useContext(Ctx);
  const value = useMemo<LocaleContext>(
    () => ({ lang, dict: parent && parent.lang === lang ? { ...parent.dict, ...dict } : dict }),
    [lang, dict, parent],
  );
  return <Ctx value={value}>{children}</Ctx>;
}

export function useLang(): Locale {
  return useContext(Ctx)?.lang ?? DEFAULT_LOCALE;
}

/**
 * Dictionnaire typé. Seuls les espaces de noms fournis par un LocaleProvider / I18nScope parent sont présents :
 * lire un espace absent lève une erreur explicite en développement.
 */
export function useDict(): Dictionary {
  const ctx = useContext(Ctx);
  const dict = ctx?.dict;
  return useMemo(() => {
    if (!dict) throw new Error("useDict doit être utilisé sous <LocaleProvider>");
    if (process.env.NODE_ENV === "production") return dict as Dictionary;
    return new Proxy(dict, {
      get(target, key) {
        if (typeof key === "string" && !(key in target) && key !== "then" && key !== "$$typeof") {
          throw new Error(`Espace de noms « ${key} » absent du dictionnaire client : ajoutez-le via <I18nScope>.`);
        }
        return Reflect.get(target, key);
      },
    }) as Dictionary;
  }, [dict]);
}

/** Outils de traduction des composants client (même interface que getI18n côté serveur). */
export function useI18n() {
  const lang = useLang();
  const d = useDict();
  return useMemo(
    () => ({
      lang,
      d,
      href: (path: string) => localePath(lang, path),
      price: (m: Money) => formatPriceIn(m, lang),
      money: (value: number, currency?: string) => formatMoney(value, lang, currency),
      date: (value: string | number | Date, options?: Intl.DateTimeFormatOptions) => formatDate(value, lang, options),
      tn: (forms: Plural, n: number, vars?: Record<string, string | number>) => tn(lang, forms, n, vars),
      t,
    }),
    [lang, d],
  );
}

/** useRouter dont push / replace / prefetch préfixent les chemins internes avec la langue courante. */
export function useLocaleRouter() {
  const router = useRouter();
  const lang = useLang();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, options?: Parameters<typeof router.push>[1]) => router.push(localePath(lang, href), options),
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) => router.replace(localePath(lang, href), options),
      prefetch: (href: string, options?: Parameters<typeof router.prefetch>[1]) => router.prefetch(localePath(lang, href), options),
    }),
    [router, lang],
  );
}
