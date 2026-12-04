import { INTL_LOCALES, type Locale } from "./locales";

/** Formatage des prix et des dates selon la langue (module neutre : serveur et client). L'euro reste la devise. */
export type Money = { value: number; currency: string };

const money = new Map<string, Intl.NumberFormat>();

export function formatMoney(value: number, lang: Locale, currency = "EUR"): string {
  const key = `${lang}:${currency}`;
  let f = money.get(key);
  if (!f) {
    f = new Intl.NumberFormat(INTL_LOCALES[lang], { style: "currency", currency });
    money.set(key, f);
  }
  return f.format(value);
}

export function formatPriceIn(m: Money, lang: Locale): string {
  return formatMoney(m.value, lang, m.currency || "EUR");
}

/** Date (chaîne Magento « AAAA-MM-JJ hh:mm:ss » ou ISO) au format de la langue ; style long par défaut. */
export function formatDate(
  value: string | number | Date,
  lang: Locale,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
): string {
  const date = typeof value === "string" ? new Date(value.includes("T") ? value : value.replace(" ", "T")) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(INTL_LOCALES[lang], options).format(date);
}
