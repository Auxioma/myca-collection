/**
 * Langues du site. Le français est la langue par défaut, servie sans préfixe (/polos) ; les autres langues sont
 * préfixées (/en/polos, /de/polos…). Les clés d'URL Magento sont identiques dans toutes les vues de magasin : le même
 * chemin fonctionne dans chaque langue. Module neutre (serveur, client et proxy).
 */
export const LOCALES = ["fr", "en", "es", "de", "ru", "cs", "it"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";

/** Cookie qui mémorise le choix de langue (posé par le sélecteur ; aucune redirection automatique). */
export const LOCALE_COOKIE = "NEXT_LOCALE";
/** En-tête posé par le proxy sur chaque requête de page (lu par les actions serveur et les gestionnaires de route). */
export const LANG_HEADER = "x-myca-lang";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Code de la vue de magasin Magento (en-tête GraphQL Store) : le français est la vue « default ». */
export const STORE_CODES: Record<Locale, string> = {
  fr: "default",
  en: "en",
  es: "es",
  de: "de",
  ru: "ru",
  cs: "cs",
  it: "it",
};

/** Locale Intl (prix, dates, règles de pluriel). */
export const INTL_LOCALES: Record<Locale, string> = {
  fr: "fr-FR",
  en: "en-GB",
  es: "es-ES",
  de: "de-DE",
  ru: "ru-RU",
  cs: "cs-CZ",
  it: "it-IT",
};

/** Locale Open Graph (og:locale). */
export const OG_LOCALES: Record<Locale, string> = {
  fr: "fr_FR",
  en: "en_GB",
  es: "es_ES",
  de: "de_DE",
  ru: "ru_RU",
  cs: "cs_CZ",
  it: "it_IT",
};

/** Nom de chaque langue dans sa propre langue (sélecteur de langue). */
export const LOCALE_LABELS: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  es: "Español",
  de: "Deutsch",
  ru: "Русский",
  cs: "Čeština",
  it: "Italiano",
};

/** Langue portée par le premier segment d'un chemin (/en/polos → en), null pour un chemin sans préfixe. */
export function localeOf(pathname: string): Locale | null {
  const first = /^\/([^/?#]+)/.exec(pathname)?.[1];
  return isLocale(first) ? first : null;
}

/** Chemin sans préfixe de langue : /en/polos → /polos, /en → /, /polos → /polos. */
export function stripLocale(pathname: string): string {
  const lang = localeOf(pathname);
  if (!lang) return pathname || "/";
  const rest = pathname.slice(lang.length + 1);
  return !rest ? "/" : rest.startsWith("/") ? rest : `/${rest}`;
}

/**
 * Chemin interne dans une langue : localePath("en", "/polos?x=1") → /en/polos?x=1 ; le français reste sans préfixe.
 * Un chemin qui porte déjà un préfixe de langue est rendu tel quel (idempotent) ; pour changer de langue, passer
 * d'abord par stripLocale. Les adresses externes, ancres, mailto: et tel: ne sont pas modifiées.
 */
export function localePath(lang: Locale, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (localeOf(path)) return path;
  if (lang === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${lang}` : /^\/[?#]/.test(path) ? `/${lang}${path.slice(1)}` : `/${lang}${path}`;
}

/** Même chemin dans une autre langue (sélecteur de langue, hreflang) : /en/polos?x → /de/polos?x. */
export function switchLocalePath(path: string, lang: Locale): string {
  return localePath(lang, stripLocale(path));
}
