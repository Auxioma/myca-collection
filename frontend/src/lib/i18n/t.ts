import { INTL_LOCALES, type Locale } from "./locales";

/**
 * Formes plurielles d'un texte, selon les catégories CLDR de la langue (Intl.PluralRules) : le français et l'anglais
 * n'utilisent que one / other ; le russe one / few / many / other ; le tchèque one / few / many / other.
 * « other » est obligatoire et sert de repli.
 */
export type Plural = { zero?: string; one?: string; two?: string; few?: string; many?: string; other: string };

/** Déclare des formes plurielles dans un dictionnaire (type commun à toutes les langues). */
export const plural = (forms: Plural): Plural => forms;

type Vars = Record<string, string | number>;

/** Remplace les {variables} d'un texte : t("Plus que {amount}", { amount: "12 €" }). */
export function t(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));
}

const rules = new Map<Locale, Intl.PluralRules>();

/** Forme plurielle adaptée à n, avec {n} (et les autres variables) remplacés : tn("ru", d.cart.items, 3). */
export function tn(lang: Locale, forms: Plural, n: number, vars?: Vars): string {
  let pr = rules.get(lang);
  if (!pr) {
    pr = new Intl.PluralRules(INTL_LOCALES[lang]);
    rules.set(lang, pr);
  }
  const text = forms[pr.select(n)] ?? forms.other;
  return t(text, { n: n.toLocaleString(INTL_LOCALES[lang]), ...vars });
}
