"use server";

import { partnerGql } from "@/lib/partner";
import { MagentoError } from "@/lib/magento";
import { STATE_FIELDS, type OrderResult, type PlaceResult, type Recipient } from "@/lib/partner-dropship";

/**
 * Étapes de « Passer une commande », appelées par le formulaire client. Chaque action renvoie l'état recalculé par
 * Magento ; un refus métier (stock, minimum, destinataire…) revient avec ok = false et son message.
 */

const NEXT = "/partenaire/commander";
const NETWORK = "Connexion interrompue : réessayez.";

async function call<K extends string, T>(field: K, query: string, variables: Record<string, unknown>): Promise<T | { ok: false; message: string; state: null }> {
  try {
    const data = await partnerGql<Record<K, T>>(query, variables, NEXT);
    return data[field];
  } catch (e) {
    if (e instanceof MagentoError) return { ok: false, message: e.message || NETWORK, state: null };
    throw e;
  }
}

const R = `{ ok message state { ${STATE_FIELDS} } }`;

export async function setOrderMode(mode: string): Promise<OrderResult> {
  return call("mycaPartnerOrderSetMode", `mutation ($m: String!) { mycaPartnerOrderSetMode(mode: $m) ${R} }`, { m: String(mode) });
}

export async function addOrderModel(productId: number, colorId: number, sizes: Record<string, number>): Promise<OrderResult> {
  const list = Object.entries(sizes)
    .map(([size, qty]) => ({ size_id: Number(size), qty: Math.trunc(Number(qty)) || 0 }))
    .filter((s) => Number.isFinite(s.size_id));
  return call(
    "mycaPartnerOrderAddModel",
    `mutation ($p: Int!, $c: Int!, $s: [MycaPartnerOrderSizeQty!]!) { mycaPartnerOrderAddModel(product_id: $p, color_id: $c, sizes: $s) ${R} }`,
    { p: Math.trunc(Number(productId)), c: Math.trunc(Number(colorId)), s: list },
  );
}

export async function removeOrderModel(productId: number, colorId: number): Promise<OrderResult> {
  return call(
    "mycaPartnerOrderRemoveModel",
    `mutation ($p: Int!, $c: Int!) { mycaPartnerOrderRemoveModel(product_id: $p, color_id: $c) ${R} }`,
    { p: Math.trunc(Number(productId)), c: Math.trunc(Number(colorId)) },
  );
}

export async function saveOrderDelivery(recipient: Recipient, declared: string): Promise<OrderResult> {
  const r = Object.fromEntries(
    (["firstname", "lastname", "street", "postcode", "city", "country_id", "telephone"] as const).map((k) => [k, String(recipient?.[k] ?? "")]),
  );
  return call(
    "mycaPartnerOrderSaveDelivery",
    `mutation ($r: MycaPartnerOrderRecipientInput, $d: String) { mycaPartnerOrderSaveDelivery(recipient: $r, declared_sale_amount: $d) ${R} }`,
    { r, d: String(declared ?? "") },
  );
}

export async function placePartnerOrder(paymentMethod: string, terms: boolean): Promise<PlaceResult> {
  const res = await call<"mycaPartnerOrderPlace", PlaceResult>(
    "mycaPartnerOrderPlace",
    `mutation ($m: String!, $t: Boolean!) { mycaPartnerOrderPlace(payment_method: $m, terms: $t) { ok message order_number redirect_url state { ${STATE_FIELDS} } } }`,
    { m: String(paymentMethod), t: terms === true },
  );
  return "order_number" in res ? res : { ...res, order_number: null, redirect_url: null };
}
