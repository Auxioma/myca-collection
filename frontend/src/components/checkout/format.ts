/** Formatage utilisable côté client (lib/catalog est réservé au serveur). Mêmes règles que formatPrice du catalogue. */
export type Money = { value: number; currency: string };

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export function formatPrice(money: Money): string {
  if (money.currency === "EUR") return euro.format(money.value);
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: money.currency }).format(money.value);
}

/** URL front d'un produit (clé d'URL Magento, sans .html). */
export const productHref = (urlKey: string) => `/${urlKey}`;
