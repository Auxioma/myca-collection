"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { customerGql } from "@/lib/auth";
import { CART_COOKIE } from "@/lib/cart";
import { str, type FormState } from "@/lib/forms";
import { CART_FIELDS, currentCart, LAST_ORDER_COOKIE, type Cart } from "@/lib/checkout";
import { gql, MagentoError } from "@/lib/magento";
import { lhref } from "@/lib/i18n/server";

/**
 * Étapes du tunnel de commande headless. Chaque action agit sur le panier courant (jeton client ou cookie invité)
 * et renvoie le panier à jour pour le récapitulatif.
 */

export type CheckoutResult = { ok: true; cart: Cart } | { ok: false; error: string };

export type AddressInput = {
  firstname: string;
  lastname: string;
  company?: string;
  street: string[];
  city: string;
  postcode: string;
  country_code: string;
  telephone: string;
  save_in_address_book?: boolean;
};

const EXPIRED = "Votre panier a expiré. Revenez au panier pour recommencer.";

/** Messages Magento / Stripe usuels traduits (les autres sont affichés tels quels). */
function frenchError(message: string): string {
  const map: [RegExp, string][] = [
    [/card was declined|card_declined/i, "Votre carte a été refusée. Essayez une autre carte."],
    [/insufficient funds/i, "Fonds insuffisants sur cette carte. Essayez une autre carte."],
    [/expired card|card has expired/i, "Cette carte a expiré."],
    [/incorrect (cvc|security code)|security code is incorrect/i, "Le cryptogramme de la carte est incorrect."],
    [/incorrect.*number|card number is incorrect/i, "Le numéro de carte est incorrect."],
    [/processing error/i, "Erreur de traitement du paiement. Réessayez dans un instant."],
    [/authentication.*(failed|unsuccessful)|unable to authenticate/i, "L’authentification 3-D Secure a échoué. Réessayez ou utilisez une autre carte."],
    [/shipping method is missing|carrier.*not available|shipping method.*not/i, "Choisissez un mode de livraison."],
    [/email.*(missing|required)|guest email/i, "Indiquez votre adresse e-mail."],
    [/could not find a cart|cart isn't active|cart.*not active|current user cannot/i, EXPIRED],
    [/billing address/i, "Indiquez votre adresse de facturation."],
    [/some of the products are out of stock|not available in the requested quantity|product that you are trying to add is not available/i,
      "Un article du panier n’est plus disponible dans la quantité demandée. Revenez au panier pour l’ajuster."],
  ];
  return map.find(([re]) => re.test(message))?.[1] ?? message;
}

async function run<T>(query: string, variables: Record<string, unknown>, pick: (data: T) => Cart): Promise<CheckoutResult> {
  const cart = await currentCart();
  if (!cart) return { ok: false, error: EXPIRED };
  try {
    const data = await gql<T>(query, { variables: { cartId: cart.cartId, ...variables }, token: cart.token, strict: true });
    return { ok: true, cart: pick(data) };
  } catch (e) {
    return { ok: false, error: e instanceof MagentoError ? frenchError(e.message) : "Une erreur est survenue, réessayez." };
  }
}

function cleanAddress(a: AddressInput) {
  return {
    firstname: a.firstname.trim(),
    lastname: a.lastname.trim(),
    company: a.company?.trim() || undefined,
    street: a.street.map((s) => s.trim()).filter(Boolean),
    city: a.city.trim(),
    postcode: a.postcode.trim(),
    country_code: a.country_code,
    telephone: a.telephone.trim(),
    save_in_address_book: Boolean(a.save_in_address_book),
  };
}

function validAddress(a: AddressInput): string | null {
  const c = cleanAddress(a);
  if (!c.firstname || !c.lastname || !c.street.length || !c.city || !c.postcode || !c.country_code || !c.telephone) {
    return "Complétez les champs obligatoires de l’adresse.";
  }
  if (c.country_code === "FR" && !/^\d{5}$/.test(c.postcode)) return "Le code postal doit comporter 5 chiffres.";
  return null;
}

/** Étape Identification (invité) : e-mail de la commande. */
export async function setCheckoutEmail(email: string): Promise<CheckoutResult> {
  const value = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { ok: false, error: "Saisissez une adresse e-mail valide (ex. : nom@domaine.fr)." };
  return run<{ setGuestEmailOnCart: { cart: Cart } }>(
    `mutation ($cartId: String!, $email: String!) { setGuestEmailOnCart(input: { cart_id: $cartId, email: $email }) { cart { ${CART_FIELDS} } } }`,
    { email: value },
    (d) => d.setGuestEmailOnCart.cart,
  );
}

/** Étape Livraison : adresse saisie ou adresse du carnet (client connecté). Renvoie les modes de livraison disponibles. */
export async function setShippingAddress(input: { address: AddressInput } | { customerAddressId: number }): Promise<CheckoutResult> {
  let shipping: Record<string, unknown>;
  if ("address" in input) {
    const invalid = validAddress(input.address);
    if (invalid) return { ok: false, error: invalid };
    shipping = { address: cleanAddress(input.address) };
  } else {
    shipping = { customer_address_id: input.customerAddressId };
  }
  return run<{ setShippingAddressesOnCart: { cart: Cart } }>(
    `mutation ($cartId: String!, $shipping: ShippingAddressInput!) {
      setShippingAddressesOnCart(input: { cart_id: $cartId, shipping_addresses: [$shipping] }) { cart { ${CART_FIELDS} } }
    }`,
    { shipping },
    (d) => d.setShippingAddressesOnCart.cart,
  );
}

export async function setShippingMethod(carrierCode: string, methodCode: string): Promise<CheckoutResult> {
  return run<{ setShippingMethodsOnCart: { cart: Cart } }>(
    `mutation ($cartId: String!, $carrier: String!, $method: String!) {
      setShippingMethodsOnCart(input: { cart_id: $cartId, shipping_methods: [{ carrier_code: $carrier, method_code: $method }] }) { cart { ${CART_FIELDS} } }
    }`,
    { carrier: carrierCode, method: methodCode },
    (d) => d.setShippingMethodsOnCart.cart,
  );
}

export type BillingInput = { sameAsShipping: true } | { address: AddressInput } | { customerAddressId: number };

/** Adresse de facturation : identique à la livraison, saisie, ou du carnet. */
export async function setBillingAddress(input: BillingInput): Promise<CheckoutResult> {
  let billing: Record<string, unknown>;
  if ("sameAsShipping" in input) billing = { same_as_shipping: true };
  else if ("address" in input) {
    const invalid = validAddress(input.address);
    if (invalid) return { ok: false, error: invalid };
    billing = { address: cleanAddress(input.address) };
  } else billing = { customer_address_id: input.customerAddressId };
  return run<{ setBillingAddressOnCart: { cart: Cart } }>(
    `mutation ($cartId: String!, $billing: BillingAddressInput!) {
      setBillingAddressOnCart(input: { cart_id: $cartId, billing_address: $billing }) { cart { ${CART_FIELDS} } }
    }`,
    { billing },
    (d) => d.setBillingAddressOnCart.cart,
  );
}

export type PlaceOrderResult =
  | { ok: true; orderNumber: string; email: string | null; clientSecret: string | null }
  | { ok: false; error: string; authClientSecret?: string; expired?: boolean };

/**
 * Paiement et commande : le moyen de paiement Stripe (ConfirmationToken créé par le Payment Element, ou carte
 * enregistrée pm_…) est posé sur le panier, puis la commande est passée. Magento confirme le PaymentIntent côté
 * serveur ; s'il demande une action (3-D Secure), le navigateur la traite avec stripe.handleNextAction(client_secret).
 */
export async function placeOrder(payment: { confirmationToken: string } | { paymentMethod: string; save?: boolean }): Promise<PlaceOrderResult> {
  const cart = await currentCart();
  if (!cart) return { ok: false, error: EXPIRED, expired: true };
  const stripe =
    "confirmationToken" in payment
      ? { confirmation_token: payment.confirmationToken }
      : { payment_method: payment.paymentMethod, save_payment_method: Boolean(payment.save) };
  const id = "confirmationToken" in payment ? payment.confirmationToken : payment.paymentMethod;
  if (!/^(ctoken_|pm_)\w+$/.test(id)) {
    return { ok: false, error: "Moyen de paiement invalide." };
  }

  try {
    const options = { token: cart.token, strict: true };
    const set = await gql<{ setPaymentMethodOnCart: { cart: { email: string | null } } }>(
      `mutation ($cartId: String!, $stripe: StripePaymentsInput!) {
        setPaymentMethodOnCart(input: { cart_id: $cartId, payment_method: { code: "stripe_payments", stripe_payments: $stripe } }) { cart { email } }
      }`,
      { ...options, variables: { cartId: cart.cartId, stripe } },
    );
    const placed = await gql<{
      placeOrder: { order: { order_number: string; client_secret: string | null } | null; errors: { message: string }[] | null };
    }>(
      `mutation ($cartId: String!) { placeOrder(input: { cart_id: $cartId }) { order { order_number client_secret } errors { message } } }`,
      { ...options, variables: { cartId: cart.cartId } },
    );
    const order = placed.placeOrder?.order;
    if (!order) return orderFailure(placed.placeOrder?.errors?.[0]?.message ?? "La commande n’a pas pu être validée.");

    // Aucun cookie modifié ici : cela rafraîchirait la page pendant l'authentification 3-D Secure (voir completeOrder).
    return { ok: true, orderNumber: order.order_number, email: set.setPaymentMethodOnCart.cart.email, clientSecret: order.client_secret };
  } catch (e) {
    return orderFailure(e instanceof MagentoError ? e.message : "La commande n’a pas pu être validée, réessayez.");
  }
}

/**
 * Fin du parcours, une fois le paiement traité : mémorise la commande pour la page de confirmation, oublie le
 * panier converti (l'invité repartira d'un nouveau panier, le client de son nouveau customerCart) et y redirige.
 */
export async function completeOrder(orderNumber: string, email: string | null): Promise<void> {
  if (!/^\d{6,}$/.test(orderNumber)) return;
  const jar = await cookies();
  const guestCart = jar.get(CART_COOKIE)?.value;
  // Garde-fou : un panier invité encore actif n'a pas été commandé.
  if (guestCart && !jar.get("myca_token")) {
    const active = await gql<{ cart: { id: string } | null }>(`query ($id: String!) { cart(cart_id: $id) { id } }`, { variables: { id: guestCart } })
      .then((d) => Boolean(d.cart))
      .catch(() => false);
    if (active) return;
  }
  jar.set(LAST_ORDER_COOKIE, JSON.stringify({ number: orderNumber, email }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  jar.delete(CART_COOKIE);
  redirect(await lhref("/checkout/onepage/success"));
}

function orderFailure(message: string): PlaceOrderResult {
  // Anciens parcours du module : « Authentication Required: pi_..._secret_... » → 3-D Secure puis nouvel essai.
  const auth = message.match(/Authentication Required:\s*(\S+_secret_\S+)/);
  if (auth) return { ok: false, error: "Authentification requise.", authClientSecret: auth[1] };
  const error = frenchError(message);
  return { ok: false, error, expired: error === EXPIRED };
}

/* ------------------------------------------------------------ Mes moyens de paiement (espace client) */

/** Supprime une carte enregistrée chez Stripe (deleteStripePaymentMethod). Pour useActionState. */
export async function deleteSavedCard(_: FormState, formData: FormData): Promise<FormState> {
  const id = str(formData, "id");
  if (!/^pm_\w+$/.test(id)) return { error: "Carte inconnue." };
  try {
    await customerGql(`mutation ($id: String!) { deleteStripePaymentMethod(input: { payment_method: $id }) }`, { id }, "/stripe/customer/paymentmethods");
  } catch (e) {
    if (e instanceof MagentoError) return { error: "La carte n’a pas pu être supprimée. Réessayez." };
    throw e;
  }
  refresh();
  return { ok: "La carte a été supprimée." };
}

/** Enregistre une carte saisie dans le Payment Element (mode « setup ») sur le compte Stripe du client. */
export async function addSavedCard(paymentMethodId: string): Promise<{ ok: boolean; error?: string }> {
  if (!/^pm_\w+$/.test(paymentMethodId)) return { ok: false, error: "Carte invalide." };
  try {
    await customerGql(
      `mutation ($id: String!) { addStripePaymentMethod(input: { payment_method: $id }) { id } }`,
      { id: paymentMethodId },
      "/stripe/customer/paymentmethods",
    );
  } catch (e) {
    if (e instanceof MagentoError) return { ok: false, error: frenchError(e.message) };
    throw e;
  }
  refresh();
  return { ok: true };
}
