"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { customerGql } from "@/lib/auth";
import { MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";
import { lhref } from "@/lib/i18n/server";

/** Actions de l'espace client. Chaque action relit le jeton côté serveur (customerGql) : rien n'est confié au navigateur. */

const message = (e: unknown, fallback: string) => (e instanceof MagentoError && e.message ? e.message : fallback);

/** Exécute la mutation et traduit l'échec en message de formulaire (les redirections de session passent). */
async function run(fn: () => Promise<unknown>, fallback: string): Promise<string | undefined> {
  try {
    await fn();
    return undefined;
  } catch (e) {
    if (e instanceof MagentoError) return message(e, fallback);
    throw e;
  }
}

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const values = { firstname: str(formData, "firstname"), lastname: str(formData, "lastname") };
  if (!values.firstname || !values.lastname) return { error: "Le prénom et le nom sont obligatoires.", values };
  const error = await run(
    () => customerGql(`mutation ($input: CustomerUpdateInput!) { updateCustomerV2(input: $input) { customer { firstname } } }`, { input: values }),
    "La mise à jour a échoué.",
  );
  if (error) return { error, values };
  refresh();
  return { ok: "Vos informations ont été enregistrées.", values };
}

export async function changeEmail(_: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email");
  const password = str(formData, "password", false);
  if (!email || !password) return { error: "Renseignez la nouvelle adresse et votre mot de passe actuel.", values: { email } };
  const error = await run(
    () => customerGql(`mutation ($email: String!, $password: String!) { updateCustomerEmail(email: $email, password: $password) { customer { email } } }`, { email, password }),
    "Le changement d’adresse e-mail a échoué.",
  );
  if (error) return { error, values: { email } };
  refresh();
  return { ok: "Votre adresse e-mail a été modifiée." };
}

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const current = str(formData, "current_password", false);
  const next = str(formData, "password", false);
  if (!current || !next) return { error: "Renseignez votre mot de passe actuel et le nouveau." };
  if (next !== str(formData, "password_confirmation", false)) return { error: "Les deux mots de passe ne correspondent pas." };
  const error = await run(
    () => customerGql(`mutation ($current: String!, $next: String!) { changeCustomerPassword(currentPassword: $current, newPassword: $next) { email } }`, { current, next }),
    "Le changement de mot de passe a échoué.",
  );
  return error ? { error } : { ok: "Votre mot de passe a été modifié." };
}

export async function setNewsletter(_: FormState, formData: FormData): Promise<FormState> {
  const subscribed = formData.get("is_subscribed") === "on";
  const error = await run(
    () => customerGql(`mutation ($s: Boolean!) { updateCustomerV2(input: { is_subscribed: $s }) { customer { is_subscribed } } }`, { s: subscribed }),
    "L’enregistrement a échoué.",
  );
  if (error) return { error };
  refresh();
  return { ok: subscribed ? "Vous êtes inscrit à la newsletter." : "Vous êtes désinscrit de la newsletter." };
}

export async function saveAddress(_: FormState, formData: FormData): Promise<FormState> {
  const id = Number(str(formData, "id")) || null;
  const values = {
    firstname: str(formData, "firstname"),
    lastname: str(formData, "lastname"),
    company: str(formData, "company"),
    street1: str(formData, "street1"),
    street2: str(formData, "street2"),
    postcode: str(formData, "postcode"),
    city: str(formData, "city"),
    country_code: str(formData, "country_code") || "FR",
    telephone: str(formData, "telephone"),
  };
  if (!values.firstname || !values.lastname || !values.street1 || !values.postcode || !values.city || !values.telephone) {
    return { error: "Tous les champs marqués d’un astérisque sont obligatoires.", values };
  }
  const input = {
    firstname: values.firstname,
    lastname: values.lastname,
    company: values.company || null,
    street: [values.street1, values.street2].filter(Boolean),
    postcode: values.postcode,
    city: values.city,
    country_code: values.country_code,
    telephone: values.telephone,
    default_shipping: formData.get("default_shipping") === "on",
    default_billing: formData.get("default_billing") === "on",
  };
  const error = await run(
    () =>
      id
        ? customerGql(`mutation ($id: Int!, $input: CustomerAddressInput!) { updateCustomerAddress(id: $id, input: $input) { id } }`, { id, input })
        : customerGql(`mutation ($input: CustomerAddressInput!) { createCustomerAddress(input: $input) { id } }`, { input }),
    "L’enregistrement de l’adresse a échoué.",
  );
  if (error) return { error, values };
  redirect(await lhref("/customer/address?saved=1"));
}

export async function deleteAddress(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  await run(() => customerGql(`mutation ($id: Int!) { deleteCustomerAddress(id: $id) }`, { id }), "");
  refresh();
}

export async function removeWishlistItem(formData: FormData) {
  const wishlistId = str(formData, "wishlist_id");
  const itemId = str(formData, "item_id");
  if (!wishlistId || !itemId) return;
  await run(
    () =>
      customerGql(
        `mutation ($w: ID!, $i: [ID!]!) { removeProductsFromWishlist(wishlistId: $w, wishlistItemsIds: $i) { user_errors { message } } }`,
        { w: wishlistId, i: [itemId] },
      ),
    "",
  );
  refresh();
}
