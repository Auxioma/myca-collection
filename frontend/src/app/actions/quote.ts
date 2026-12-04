"use server";

import { refresh } from "next/cache";
import { customerGql } from "@/lib/auth";
import { MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";
import { QUOTE_ACTION_MUTATION, REQUEST_QUOTE_MUTATION, type QuoteResult } from "@/lib/quote";

/** Actions « Mes devis ». Le jeton est relu côté serveur ; Magento vérifie que le devis appartient au client. */

export type QuoteFormState = (NonNullable<FormState> & { quoteId?: number }) | undefined;

const ACTIONS = ["envoyer", "accepter", "refuser", "annuler", "commander"];

export async function quoteAction(_: QuoteFormState, formData: FormData): Promise<QuoteFormState> {
  const id = Number(str(formData, "id"));
  const action = str(formData, "action");
  if (!id || !ACTIONS.includes(action)) return { error: "Action inconnue." };
  try {
    const data = await customerGql<{ mycaQuoteAction: QuoteResult }>(QUOTE_ACTION_MUTATION, { id, action }, `/devis?devis=${id}`);
    const result = data.mycaQuoteAction;
    if (!result.success) return { error: result.message };
    refresh();
    return { ok: result.message, quoteId: id };
  } catch (e) {
    if (e instanceof MagentoError) return { error: e.message || "L’action a échoué." };
    throw e;
  }
}

/** « Demander un devis » depuis le panier du client connecté (bouton « envoyer » ou « brouillon »). */
export async function requestQuote(_: QuoteFormState, formData: FormData): Promise<QuoteFormState> {
  const note = str(formData, "note");
  const send = formData.get("brouillon") === null;
  if (note.length > 2000) return { error: "Votre message ne doit pas dépasser 2 000 caractères.", values: { note } };
  try {
    const data = await customerGql<{ mycaRequestQuote: QuoteResult }>(REQUEST_QUOTE_MUTATION, { note: note || null, send }, "/devis");
    const result = data.mycaRequestQuote;
    if (!result.success) return { error: result.message, values: { note } };
    return { ok: result.message, quoteId: result.quote_id ?? undefined };
  } catch (e) {
    if (e instanceof MagentoError) return { error: e.message || "La demande de devis a échoué.", values: { note } };
    throw e;
  }
}
