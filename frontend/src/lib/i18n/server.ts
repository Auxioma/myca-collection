import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { loadDictionary, type Dictionary } from "./dictionaries";
import { formatMoney, formatPriceIn, formatDate, type Money } from "./format";
import {
  DEFAULT_LOCALE,
  isLocale,
  LANG_HEADER,
  localePath,
  LOCALES,
  OG_LOCALES,
  type Locale,
} from "./locales";
import { tn, t, type Plural } from "./t";

/**
 * Langue de la page en cours (Server Components et fonctions "use cache" : la langue entre alors dans la clé de cache).
 * Une langue inconnue donne une 404 (le proxy n'en laisse normalement passer aucune).
 */
export async function getLang(): Promise<Locale> {
  const value = await rootLang();
  if (!isLocale(value)) notFound();
  return value;
}

/**
 * Langue de la requête en cours, quel que soit le contexte :
 * - Server Component / "use cache" : paramètre racine [lang] ;
 * - action serveur / gestionnaire de route (pas de paramètres racine) : en-tête x-myca-lang posé par le proxy
 *   d'après l'adresse de la page qui a déclenché l'action ;
 * - à défaut : français.
 */
export async function currentLang(): Promise<Locale> {
  try {
    const value = await rootLang();
    if (isLocale(value)) return value;
  } catch {
    // Action serveur ou gestionnaire de route : pas de paramètres racine.
  }
  try {
    const value = (await headers()).get(LANG_HEADER);
    if (isLocale(value)) return value;
  } catch {
    // Hors requête (ex. "use cache" appelé depuis une action) : langue par défaut.
  }
  return DEFAULT_LOCALE;
}

/** Dictionnaire d'une langue (par défaut celle de la requête en cours). */
export async function getDictionary(lang?: Locale): Promise<Dictionary> {
  return loadDictionary(lang ?? (await currentLang()));
}

/** Chemin interne dans la langue de la requête en cours : redirect(await lhref("/checkout/cart")). */
export async function lhref(path: string): Promise<string> {
  return localePath(await currentLang(), path);
}

/** Outils de traduction des Server Components : langue, dictionnaire, liens, prix, pluriels, dates. */
export async function getI18n() {
  const lang = await getLang();
  const d = await loadDictionary(lang);
  return {
    lang,
    d,
    href: (path: string) => localePath(lang, path),
    price: (m: Money) => formatPriceIn(m, lang),
    money: (value: number, currency?: string) => formatMoney(value, lang, currency),
    date: (value: string | number | Date, options?: Intl.DateTimeFormatOptions) => formatDate(value, lang, options),
    tn: (forms: Plural, n: number, vars?: Record<string, string | number>) => tn(lang, forms, n, vars),
    t,
  };
}

/** Champs Open Graph communs, dans la langue de la page. */
export function ogDefaults(lang: Locale) {
  return { siteName: "MYCA", locale: OG_LOCALES[lang], type: "website" } as const;
}

/**
 * Adresse canonique et variantes de langue (hreflang) d'une page publique ; x-default pointe vers le français.
 * Chemins relatifs, résolus sur metadataBase (SITE_URL).
 */
export function alternatesFor(lang: Locale, path: string): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)]));
  languages["x-default"] = localePath(DEFAULT_LOCALE, path);
  return { canonical: localePath(lang, path), languages };
}
