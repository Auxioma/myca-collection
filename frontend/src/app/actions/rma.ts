"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { customerGql } from "@/lib/auth";
import { gql, MagentoError } from "@/lib/magento";
import { partnerGql } from "@/lib/partner";
import { str, type FormState } from "@/lib/forms";
import { lhref } from "@/lib/i18n/server";
import {
  clearGuestCredentials,
  getGuestCredentials,
  getGuestReturns,
  GUEST_PATH,
  setGuestCredentials,
  type GuestCredentials,
} from "@/lib/rma";

/**
 * Actions des retours. Le demandeur est toujours relu côté serveur : jeton client (customerGql / partnerGql) ou
 * cookie httpOnly du client sans compte. Les règles métier (quantités, délais, motifs, transitions) sont
 * revérifiées par Magento (RmaManagement), qui renvoie le message d'erreur affiché.
 */

export type RmaScope = "customer" | "guest" | "partner";
type Result = { id: number; increment_id: string; message: string };

const MUTATIONS: Record<RmaScope, { create: string; action: string }> = {
  customer: { create: "mycaCreateCustomerReturn", action: "mycaCustomerReturnAction" },
  guest: { create: "mycaCreateGuestReturn", action: "mycaGuestReturnAction" },
  partner: { create: "mycaCreatePartnerReturn", action: "mycaPartnerReturnAction" },
};

async function mutate(scope: RmaScope, field: string, input: Record<string, unknown>): Promise<Result> {
  const query = `mutation ($input: ${field.startsWith("mycaCreate") ? "MycaRmaCreateInput" : "MycaRmaActionInput"}!) { ${field}(input: $input) { id increment_id message } }`;
  if (scope === "guest") {
    const guest = await getGuestCredentials();
    if (!guest) redirect(await lhref(GUEST_PATH));
    const data = await gql<Record<string, Result>>(query, { variables: { input: { ...input, guest } }, strict: true });
    return data[field];
  }
  const data = scope === "partner" ? await partnerGql<Record<string, Result>>(query, { input }) : await customerGql<Record<string, Result>>(query, { input });
  return data[field];
}

const errorMessage = (e: unknown, fallback: string) => (e instanceof MagentoError && e.message ? e.message : fallback);

/** « Envoyer la demande » : articles (qty[<ligne>]), souhaits d'échange (wish[<ligne>]), type, motif, commentaire. */
export async function createReturn(scope: RmaScope, _: FormState, formData: FormData): Promise<FormState> {
  const items: { order_item_id: number; qty: number; exchange_wish?: string }[] = [];
  const type = str(formData, "type");
  for (const [key, value] of formData.entries()) {
    const m = key.match(/^qty\[(\d+)]$/);
    if (!m || typeof value !== "string" || !(Number(value) > 0)) continue;
    const wish = str(formData, `wish[${m[1]}]`);
    items.push({ order_item_id: Number(m[1]), qty: Number(value), ...(type === "exchange" && wish ? { exchange_wish: wish } : {}) });
  }
  const values: Record<string, string> = {
    type,
    reason: str(formData, "reason"),
    comment: str(formData, "comment"),
    origin: str(formData, "origin"),
  };
  for (const [key, value] of formData.entries()) {
    if (/^(qty|wish)\[\d+]$/.test(key) && typeof value === "string") values[key] = value;
  }
  const orderId = Number(str(formData, "order_id")) || null;
  let result: Result;
  try {
    result = await mutate(scope, MUTATIONS[scope].create, {
      order_id: orderId,
      type,
      reason: values.reason,
      comment: values.comment || null,
      origin: scope === "partner" && values.origin ? values.origin : null,
      items,
    });
  } catch (e) {
    if (e instanceof MagentoError) return { error: errorMessage(e, "L’enregistrement de la demande a échoué."), values };
    throw e;
  }
  if (scope === "partner") redirect(await lhref(`/partenaire/retours?demande=${result.id}&nouvelle=1`));
  redirect(await lhref(`${scope === "guest" ? GUEST_PATH : "/retours"}/voir?id=${result.id}&nouvelle=1`));
}

/** Actions du demandeur : annuler, expedie, message ; boutique : client-rembourse. */
export async function returnAction(scope: RmaScope, _: FormState, formData: FormData): Promise<FormState> {
  const input = { id: Number(str(formData, "id")), action: str(formData, "action"), message: str(formData, "message") || null };
  if (input.action === "message" && !input.message) return { error: "Le message est vide." };
  let result: Result;
  try {
    result = await mutate(scope, MUTATIONS[scope].action, input);
  } catch (e) {
    if (e instanceof MagentoError) return { error: errorMessage(e, "L’action a échoué."), values: input.message ? { message: input.message } : undefined };
    throw e;
  }
  if (input.action === "message") {
    refresh();
    return { ok: result.message };
  }
  // Le bouton disparaît avec le changement d'état : le message « à jour » est affiché par la page (?maj=1).
  if (scope === "partner") redirect(await lhref(`/partenaire/retours?demande=${result.id}&maj=1`));
  redirect(await lhref(`${scope === "guest" ? GUEST_PATH : "/retours"}/voir?id=${result.id}&maj=1`));
}

/** Client sans compte : retrouver la commande (référence, nom, e-mail) avant de demander ou suivre un retour. */
export async function findGuestOrder(_: FormState, formData: FormData): Promise<FormState> {
  const guest: GuestCredentials = {
    order_number: str(formData, "order_number"),
    lastname: str(formData, "lastname"),
    email: str(formData, "email"),
  };
  if (!guest.order_number || !guest.lastname || !guest.email) {
    return { error: "Tous les champs marqués d’un astérisque sont obligatoires.", values: guest };
  }
  try {
    await getGuestReturns(guest);
  } catch (e) {
    if (e instanceof MagentoError) return { error: errorMessage(e, "Commande introuvable."), values: guest };
    throw e;
  }
  await setGuestCredentials(guest);
  redirect(await lhref(GUEST_PATH));
}

export async function forgetGuestOrder() {
  await clearGuestCredentials();
  redirect(await lhref(GUEST_PATH));
}
