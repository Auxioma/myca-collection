"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearToken, getToken, setToken } from "@/lib/auth";
import { CART_COOKIE, getCartId, getCustomerCartId, setCartId } from "@/lib/cart";
import { gql, MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";
import { lhref } from "@/lib/i18n/server";

const ACCOUNT = "/customer/account";

/** Redirection après connexion : chemin interne uniquement (pas de //hote ni d'URL absolue). */
function safeNext(next: string) {
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : ACCOUNT;
}

/** Message Magento lisible, sinon message générique. */
function magentoMessage(e: unknown, fallback: string) {
  return e instanceof MagentoError && e.message ? e.message : fallback;
}

/**
 * Ouvre la session : jeton dans un cookie httpOnly, puis le panier invité est fusionné dans le panier
 * du client (mergeCarts), qui devient le panier courant.
 */
async function openSession(email: string, password: string) {
  const data = await gql<{ generateCustomerToken: { token: string } }>(
    `mutation ($email: String!, $password: String!) { generateCustomerToken(email: $email, password: $password) { token } }`,
    { variables: { email, password }, strict: true },
  );
  const token = data.generateCustomerToken.token;
  await setToken(token);

  try {
    const [guestCartId, customerCartId] = await Promise.all([getCartId(), getCustomerCartId(token)]);
    if (guestCartId && guestCartId !== customerCartId) {
      await gql(
        `mutation ($source: String!, $destination: String!) { mergeCarts(source_cart_id: $source, destination_cart_id: $destination) { id } }`,
        { variables: { source: guestCartId, destination: customerCartId }, token },
      ).catch(() => undefined); // panier invité expiré ou vide : rien à fusionner
    }
    await setCartId(customerCartId);
  } catch {
    // La connexion reste valable même si le panier n'a pas pu être récupéré.
  }
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email");
  const password = str(formData, "password", false);
  if (!email || !password) return { error: "Renseignez votre adresse e-mail et votre mot de passe.", values: { email } };
  try {
    await openSession(email, password);
  } catch {
    return { error: "Adresse e-mail ou mot de passe incorrect, ou compte temporairement verrouillé.", values: { email } };
  }
  redirect(await lhref(safeNext(str(formData, "next"))));
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const values = {
    firstname: str(formData, "firstname"),
    lastname: str(formData, "lastname"),
    email: str(formData, "email"),
  };
  const password = str(formData, "password", false);
  if (!values.firstname || !values.lastname || !values.email || !password) {
    return { error: "Tous les champs marqués d’un astérisque sont obligatoires.", values };
  }
  if (password !== str(formData, "password_confirmation", false)) {
    return { error: "Les deux mots de passe ne correspondent pas.", values };
  }
  try {
    await gql(
      `mutation ($input: CustomerCreateInput!) { createCustomerV2(input: $input) { customer { email } } }`,
      { variables: { input: { ...values, password, is_subscribed: formData.get("is_subscribed") === "on" } }, strict: true },
    );
  } catch (e) {
    return { error: magentoMessage(e, "La création du compte a échoué, réessayez."), values };
  }
  try {
    await openSession(values.email, password);
  } catch {
    redirect(await lhref("/customer/account/login"));
  }
  redirect(await lhref(ACCOUNT));
}

export async function forgotPassword(_: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email");
  if (!email) return { error: "Renseignez votre adresse e-mail.", values: { email } };
  try {
    await gql(`mutation ($email: String!) { requestPasswordResetEmail(email: $email) }`, { variables: { email } });
  } catch {
    // Même réponse que le compte existe ou non (pas de divulgation des comptes).
  }
  return {
    ok: "Si un compte existe pour cette adresse, vous allez recevoir un e-mail pour choisir un nouveau mot de passe.",
    values: { email },
  };
}

export async function resetPassword(_: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email");
  const token = str(formData, "token");
  const password = str(formData, "password", false);
  if (!email || !token || !password) return { error: "Renseignez votre adresse e-mail et un nouveau mot de passe.", values: { email } };
  if (password !== str(formData, "password_confirmation", false)) {
    return { error: "Les deux mots de passe ne correspondent pas.", values: { email } };
  }
  try {
    await gql(
      `mutation ($email: String!, $token: String!, $password: String!) { resetPassword(email: $email, resetPasswordToken: $token, newPassword: $password) }`,
      { variables: { email, token, password }, strict: true },
    );
  } catch (e) {
    return { error: magentoMessage(e, "Le lien a expiré ou n’est plus valable. Demandez-en un nouveau."), values: { email } };
  }
  redirect(await lhref("/customer/account/login?reset=1"));
}

export async function logout() {
  const token = await getToken();
  if (token) {
    await gql(`mutation { revokeCustomerToken { result } }`, { token }).catch(() => undefined);
  }
  await clearToken();
  (await cookies()).delete(CART_COOKIE);
  redirect(await lhref("/customer/account/logoutSuccess"));
}
