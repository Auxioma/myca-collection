import type { Locale } from "../locales";
import type { Dictionary } from "./fr";

export type { Dictionary };

/** Chargement paresseux : seul le dictionnaire de la langue demandée est importé. */
const loaders: Record<Locale, () => Promise<Dictionary>> = {
  fr: () => import("./fr").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
  es: () => import("./es").then((m) => m.default),
  de: () => import("./de").then((m) => m.default),
  ru: () => import("./ru").then((m) => m.default),
  cs: () => import("./cs").then((m) => m.default),
  it: () => import("./it").then((m) => m.default),
};

export const loadDictionary = (lang: Locale): Promise<Dictionary> => loaders[lang]();

/** Espaces de noms envoyés au navigateur par le LocaleProvider racine (composants client de l'habillage public). */
export const CLIENT_NAMESPACES = [
  "common",
  "language",
  "header",
  "drawer",
  "bottomNav",
  "search",
  "miniCart",
  "newsletter",
  "catalog",
  "product",
] as const satisfies readonly (keyof Dictionary)[];

export type Namespace = keyof Dictionary;

/** Sous-ensemble d'un dictionnaire (espaces de noms choisis), pour les fournisseurs client. */
export function pickNamespaces<K extends Namespace>(dict: Dictionary, keys: readonly K[]): Pick<Dictionary, K> {
  return Object.fromEntries(keys.map((k) => [k, dict[k]])) as Pick<Dictionary, K>;
}
