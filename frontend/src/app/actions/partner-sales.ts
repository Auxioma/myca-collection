"use server";

import { refresh } from "next/cache";
import { partnerGql } from "@/lib/partner";
import { MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";

/**
 * Actions de « Mes marges & ventes ». Les contrôles (titulaire seul pour la grille, commande de la boutique en
 * dropshipping, montants) sont faits par Magento ; son message d'erreur est affiché tel quel.
 */

async function run(fn: () => Promise<{ message: string }>, fallback: string, values?: Record<string, string>): Promise<FormState> {
  try {
    const { message } = await fn();
    refresh();
    return { ok: message, values };
  } catch (e) {
    if (e instanceof MagentoError) return { error: e.message || fallback, values };
    throw e;
  }
}

export async function saveSalePrices(_: FormState, formData: FormData): Promise<FormState> {
  const prices: { product_id: number; price: string }[] = [];
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    const m = /^price\[(\d+)\]$/.exec(key);
    if (m && typeof value === "string") {
      prices.push({ product_id: Number(m[1]), price: value.trim() });
      values[m[1]] = value;
    }
  }
  return run(
    async () =>
      (
        await partnerGql<{ mycaPartnerSaveSalePrices: { message: string } }>(
          `mutation ($p: [MycaPartnerSalePriceInput!]!) { mycaPartnerSaveSalePrices(prices: $p) { message } }`,
          { p: prices },
          "/partenaire/marges?vue=prix",
        )
      ).mycaPartnerSaveSalePrices,
    "L’enregistrement a échoué.",
    values,
  );
}

export async function declareSale(_: FormState, formData: FormData): Promise<FormState> {
  const orderId = Number(str(formData, "order_id"));
  const amount = str(formData, "amount");
  return run(
    async () =>
      (
        await partnerGql<{ mycaPartnerDeclareSale: { message: string } }>(
          `mutation ($o: Int!, $a: String) { mycaPartnerDeclareSale(order_id: $o, amount: $a) { message } }`,
          { o: orderId, a: amount },
          "/partenaire/marges?vue=ventes",
        )
      ).mycaPartnerDeclareSale,
    "L’enregistrement a échoué.",
    { amount },
  );
}
