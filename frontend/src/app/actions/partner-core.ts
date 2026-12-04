"use server";

import { refresh } from "next/cache";
import { gql, MagentoError } from "@/lib/magento";
import { partnerGql } from "@/lib/partner";
import { str, type FormState } from "@/lib/forms";

/**
 * Actions de l'espace partenaire (profil, notifications) et candidature publique. Les règles (rôle titulaire,
 * validation) sont appliquées par Magento ; le front ne fait que transmettre la saisie et afficher le message.
 */

const PROFILE_TEXT = ["company_name", "street", "postcode", "city", "country_id", "phone", "email", "description", "opening_date"] as const;
const PROFILE_SWITCHES = ["show_in_directory", "notify_new_collections", "notify_promotions", "allow_contact", "hide_contact_details"] as const;

const failure = (e: unknown, fallback: string) => {
  if (e instanceof MagentoError) return e.message || fallback;
  throw e;
};

export async function updatePartnerProfile(_: FormState, formData: FormData): Promise<FormState> {
  const values: Record<string, string> = {};
  for (const k of PROFILE_TEXT) values[k] = str(formData, k);
  const input: Record<string, string | boolean> = { ...values };
  for (const k of PROFILE_SWITCHES) {
    input[k] = formData.get(k) === "1";
    values[k] = input[k] ? "1" : "0";
  }
  if (!values.company_name) return { error: "Le nom de la boutique est obligatoire.", values };
  try {
    await partnerGql(
      `mutation ($input: MycaPartnerProfileInput!) { mycaPartnerUpdateProfile(input: $input) { company_name } }`,
      { input },
      "/partenaire/profil",
    );
  } catch (e) {
    return { error: failure(e, "L’enregistrement a échoué."), values };
  }
  refresh();
  return { ok: "Le profil de la boutique a été enregistré.", values };
}

export async function savePartnerNotifications(_: FormState, formData: FormData): Promise<FormState> {
  const codes = formData.getAll("codes").map(String);
  const notifications = codes.map((code) => ({ code, enabled: formData.get(`notifications[${code}]`) === "1" }));
  try {
    await partnerGql(
      `mutation ($n: [MycaPartnerNotificationInput!]!) { mycaPartnerSaveNotifications(notifications: $n) { is_owner } }`,
      { n: notifications },
      "/partenaire/parametres",
    );
  } catch (e) {
    return { error: failure(e, "L’enregistrement a échoué.") };
  }
  refresh();
  return { ok: "Vos paramètres ont été enregistrés." };
}

const APPLICATION_TEXT = [
  "company_name", "siret", "vat_id", "country_id", "contact_name", "email", "phone", "website", "street", "postcode", "city",
  "sales_mode", "annual_volume", "message", "company_website",
] as const;

/** Candidature « Devenir partenaire » (P17), sans connexion. La saisie est réaffichée en cas d'erreur. */
export async function submitPartnerApplication(_: FormState, formData: FormData): Promise<FormState> {
  const values: Record<string, string> = {};
  for (const k of APPLICATION_TEXT) values[k] = str(formData, k);
  const terms = formData.get("terms") === "1";
  const consent = formData.get("contact_consent") === "1";
  if (!terms || !consent) {
    return { error: "Merci d’accepter les conditions de vente professionnelles et d’être recontacté par MYCA.", values };
  }
  try {
    const d = await gql<{ mycaPartnerSubmitApplication: { message: string } }>(
      `mutation ($input: MycaPartnerApplicationInput!) { mycaPartnerSubmitApplication(input: $input) { message } }`,
      { variables: { input: { ...values, terms, contact_consent: consent } }, strict: true },
    );
    return { ok: d.mycaPartnerSubmitApplication.message };
  } catch (e) {
    return { error: failure(e, "L’envoi de la candidature a échoué. Réessayez dans un instant."), values };
  }
}
