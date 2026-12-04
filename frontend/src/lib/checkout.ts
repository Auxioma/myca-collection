import "server-only";
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { getToken } from "./auth";
import { getCartId } from "./cart";
import { gql, MagentoError } from "./magento";
import type { Money } from "./catalog";

/**
 * Panier et tunnel de commande headless (Magento GraphQL + Stripe Payment Element).
 * Rien n'est mis en cache : le panier est personnel et change à chaque action. Seule la clé publique Stripe
 * (getStripeConfiguration, donnée publique) l'est.
 */

export type CartAddress = {
  firstname: string;
  lastname: string;
  company: string | null;
  street: string[];
  city: string;
  postcode: string | null;
  country: { code: string; label: string };
  telephone: string | null;
};

export type ShippingMethod = {
  carrier_code: string;
  method_code: string;
  carrier_title: string;
  method_title: string;
  amount: Money;
  price_incl_tax: Money;
  available: boolean;
  error_message: string | null;
};

export type CartItem = {
  uid: string;
  quantity: number;
  myca_low_stock_qty: number | null;
  errors: { message: string }[] | null;
  product: {
    name: string;
    sku: string;
    url_key: string | null;
    thumbnail: { url: string; label: string | null } | null;
  };
  prices: {
    price_including_tax: Money;
    row_total_including_tax: Money;
  };
  configurable_options?: { option_label: string; value_label: string; configurable_product_option_value_uid: string }[];
  configured_variant?: { sku: string; thumbnail: { url: string } | null };
  customizable_options?: { label: string; values: { label: string | null; value: string | null }[] }[];
};

export type FreeRelay = { threshold: number; eligible: number; remaining: number; reached: boolean; percent: number };

export type Cart = {
  id: string;
  email: string | null;
  total_quantity: number;
  is_virtual: boolean;
  applied_coupons: { code: string }[] | null;
  items: CartItem[];
  prices: {
    subtotal_including_tax: Money;
    subtotal_excluding_tax: Money;
    grand_total: Money;
    applied_taxes: { label: string; amount: Money }[];
    discounts: { label: string; amount: Money }[] | null;
  };
  shipping_addresses: (CartAddress & {
    customer_address_id?: number | null;
    available_shipping_methods: ShippingMethod[];
    selected_shipping_method: (Omit<ShippingMethod, "available" | "error_message" | "price_incl_tax">) | null;
  })[];
  billing_address: CartAddress | null;
  available_payment_methods: { code: string; title: string }[];
  myca_free_relay: FreeRelay | null;
};

const MONEY = `value currency`;
const ADDRESS = `firstname lastname company street city postcode country { code label } telephone`;
const METHOD = `carrier_code method_code carrier_title method_title amount { ${MONEY} }`;

export const CART_FIELDS = /* GraphQL */ `
  id email total_quantity is_virtual
  applied_coupons { code }
  items {
    uid quantity myca_low_stock_qty
    errors { message }
    product { name sku url_key thumbnail { url label } }
    prices { price_including_tax { ${MONEY} } row_total_including_tax { ${MONEY} } }
    ... on ConfigurableCartItem {
      configurable_options { option_label value_label configurable_product_option_value_uid }
      configured_variant { sku thumbnail { url } }
    }
    ... on SimpleCartItem { customizable_options { label values { label value } } }
  }
  prices {
    subtotal_including_tax { ${MONEY} }
    subtotal_excluding_tax { ${MONEY} }
    grand_total { ${MONEY} }
    applied_taxes { label amount { ${MONEY} } }
    discounts { label amount { ${MONEY} } }
  }
  shipping_addresses {
    ${ADDRESS}
    available_shipping_methods { ${METHOD} price_incl_tax { ${MONEY} } available error_message }
    selected_shipping_method { ${METHOD} }
  }
  billing_address { ${ADDRESS} }
  available_payment_methods { code title }
  myca_free_relay { threshold eligible remaining reached percent }
`;

/** Panier courant sans le créer : panier client (jeton) ou panier invité (cookie). Null si absent ou expiré. */
export async function getCart(): Promise<{ cart: Cart | null; token?: string }> {
  const token = await getToken();
  if (token) {
    try {
      const data = await gql<{ customerCart: Cart }>(`{ customerCart { ${CART_FIELDS} } }`, { token, strict: true });
      return { cart: data.customerCart, token };
    } catch (e) {
      if (!(e instanceof MagentoError) || !e.isAuth) throw e;
    }
  }
  const id = await getCartId();
  if (!id) return { cart: null };
  try {
    const data = await gql<{ cart: Cart | null }>(`query ($id: String!) { cart(cart_id: $id) { ${CART_FIELDS} } }`, {
      variables: { id },
      strict: true,
    });
    return { cart: data.cart };
  } catch (e) {
    // Panier inconnu, inactif (déjà commandé) ou appartenant à un client.
    if (e instanceof MagentoError) return { cart: null };
    throw e;
  }
}

/** Identifiant du panier à modifier (sans création), avec le jeton s'il s'agit d'un panier client. */
export async function currentCart(): Promise<{ cartId: string; token?: string } | null> {
  const token = await getToken();
  if (token) {
    try {
      const data = await gql<{ customerCart: { id: string } }>(`{ customerCart { id } }`, { token, strict: true });
      return { cartId: data.customerCart.id, token };
    } catch (e) {
      if (!(e instanceof MagentoError) || !e.isAuth) throw e;
    }
  }
  const cartId = await getCartId();
  return cartId ? { cartId } : null;
}

/** Clé publique Stripe et langue, lues dans la configuration du module Stripe (jamais la clé secrète). */
export async function getStripeConfig(): Promise<{ apiKey: string; locale: string } | null> {
  "use cache";
  cacheLife("hours");
  try {
    const data = await gql<{ getStripeConfiguration: { apiKey: string | null; locale: string | null } | null }>(
      `{ getStripeConfiguration { apiKey locale } }`,
    );
    const c = data.getStripeConfiguration;
    return c?.apiKey ? { apiKey: c.apiKey, locale: c.locale ?? "fr" } : null;
  } catch {
    return null;
  }
}

export type SavedCard = {
  id: string;
  type: string | null;
  label: string | null;
  brand: string | null;
  exp_month: number | null;
  exp_year: number | null;
};

/** Moyens de paiement enregistrés chez Stripe pour le client connecté (vide en cas d'erreur). */
export async function getSavedCards(token: string): Promise<SavedCard[]> {
  try {
    const data = await gql<{ listStripePaymentMethods: SavedCard[] | null }>(
      `mutation { listStripePaymentMethods { id type label brand exp_month exp_year } }`,
      { token, strict: true },
    );
    return data.listStripePaymentMethods ?? [];
  } catch {
    return [];
  }
}

/** Dernière commande passée dans ce navigateur (cookie httpOnly posé par placeOrder), pour la page de confirmation. */
export const LAST_ORDER_COOKIE = "myca_last_order";

export async function getLastOrder(): Promise<{ number: string; email: string | null } | null> {
  const raw = (await cookies()).get(LAST_ORDER_COOKIE)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as { number?: unknown; email?: unknown };
    return typeof v.number === "string" ? { number: v.number, email: typeof v.email === "string" ? v.email : null } : null;
  } catch {
    return null;
  }
}

/** Montant Stripe (centimes) d'un montant Magento en euros. */
export const toStripeAmount = (value: number) => Math.round(value * 100);
