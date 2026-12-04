"use server";

import { cookies } from "next/headers";
import { CART_COOKIE, ensureCart } from "@/lib/cart";
import { currentCart } from "@/lib/checkout";
import { str, type FormState } from "@/lib/forms";
import { gql, MagentoError } from "@/lib/magento";
import { getDictionary } from "@/lib/i18n/server";

export type AddToCartResult = { ok: boolean; message: string; quantity?: number };

type AddResponse = {
  addProductsToCart: {
    cart: { total_quantity: number };
    user_errors: { code: string; message: string }[];
  };
};

const MUTATION = /* GraphQL */ `
  mutation ($cartId: String!, $items: [CartItemInput!]!) {
    addProductsToCart(cartId: $cartId, cartItems: $items) {
      cart { total_quantity }
      user_errors { code message }
    }
  }
`;

/** Ajoute un produit (simple ou configurable avec ses options) au panier (invité ou client connecté). */
export async function addToCart(sku: string, selectedOptions: string[], quantity = 1): Promise<AddToCartResult> {
  const send = async () => {
    const { cartId, token } = await ensureCart();
    return gql<AddResponse>(MUTATION, {
      variables: { cartId, items: [{ sku, quantity, selected_options: selectedOptions }] },
      token,
      strict: true, // sinon une erreur Magento (panier inactif…) arrive avec data nulle et n'est pas rattrapée
    });
  };

  try {
    let data: AddResponse;
    try {
      data = await send();
    } catch (e) {
      // Panier expiré ou déjà converti en commande : on en recrée un.
      if (!(e instanceof MagentoError) || !/cart/i.test(e.message)) throw e;
      (await cookies()).delete(CART_COOKIE);
      data = await send();
    }
    const errors = data.addProductsToCart.user_errors;
    if (errors.length) return { ok: false, message: errors[0].message };
    const d = await getDictionary();
    return { ok: true, message: d.product.added, quantity: data.addProductsToCart.cart.total_quantity };
  } catch (e) {
    console.error("addToCart", sku, e instanceof Error ? e.message : e);
    const d = await getDictionary();
    return { ok: false, message: d.product.addFailed };
  }
}

/* ------------------------------------------------------------------ Page panier */

export type CartActionResult = { ok: boolean; error?: string };

type UserError = { message: string };

async function cartMutation<T>(query: string, variables: Record<string, unknown>): Promise<T | CartActionResult> {
  const cart = await currentCart();
  if (!cart) return { ok: false, error: "Votre panier a expiré. Rechargez la page." };
  try {
    return await gql<T>(query, { variables: { cartId: cart.cartId, ...variables }, token: cart.token, strict: true });
  } catch (e) {
    return { ok: false, error: e instanceof MagentoError ? e.message : "La mise à jour du panier a échoué, réessayez." };
  }
}

const isFailure = (r: unknown): r is CartActionResult => typeof r === "object" && r !== null && "ok" in r;

/** Nouvelle quantité d'une ligne (0 : suppression). */
export async function updateCartItem(uid: string, quantity: number): Promise<CartActionResult> {
  if (!Number.isFinite(quantity) || quantity < 0) return { ok: false, error: "Quantité invalide." };
  if (quantity === 0) return removeCartItem(uid);
  const r = await cartMutation<{ updateCartItems: { errors: UserError[] | null } }>(
    `mutation ($cartId: String!, $uid: ID!, $qty: Float!) {
      updateCartItems(input: { cart_id: $cartId, cart_items: [{ cart_item_uid: $uid, quantity: $qty }] }) { errors { message } }
    }`,
    { uid, qty: quantity },
  );
  if (isFailure(r)) return r;
  const err = r.updateCartItems.errors?.[0];
  return err ? { ok: false, error: err.message } : { ok: true };
}

export async function removeCartItem(uid: string): Promise<CartActionResult> {
  const r = await cartMutation<unknown>(
    `mutation ($cartId: String!, $uid: ID!) { removeItemFromCart(input: { cart_id: $cartId, cart_item_uid: $uid }) { cart { id } } }`,
    { uid },
  );
  return isFailure(r) ? r : { ok: true };
}

/** Code promo : appliquer (champ coupon_code) ou retirer (champ remove). Pour useActionState. */
export async function couponAction(_: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("remove")) {
    const r = await cartMutation<unknown>(
      `mutation ($cartId: String!) { removeCouponFromCart(input: { cart_id: $cartId }) { cart { id } } }`,
      {},
    );
    return isFailure(r) ? { error: r.error } : { ok: "Le code promo a été retiré." };
  }
  const code = str(formData, "coupon_code");
  if (!code) return { error: "Saisissez un code promo." };
  const r = await cartMutation<unknown>(
    `mutation ($cartId: String!, $code: String!) { applyCouponToCart(input: { cart_id: $cartId, coupon_code: $code }) { cart { id } } }`,
    { code },
  );
  if (isFailure(r)) {
    const message = /not valid|n'est pas valide|isn't valid|is not applicable/i.test(r.error ?? "")
      ? `Le code promo « ${code} » n’est pas valide.`
      : r.error;
    return { error: message, values: { coupon_code: code } };
  }
  return { ok: `Code appliqué : ${code}` };
}

/**
 * Recrée un panier avec les mêmes articles (paiement 3-D Secure abandonné ou refusé : la commande Magento
 * reste en attente de paiement et le panier d'origine est déjà converti).
 */
export async function restoreCart(
  items: { sku: string; quantity: number; selected_options: string[] }[],
  email?: string | null,
): Promise<CartActionResult> {
  try {
    (await cookies()).delete(CART_COOKIE);
    const { cartId, token } = await ensureCart();
    const data = await gql<AddResponse>(MUTATION, { variables: { cartId, items }, token });
    const err = data.addProductsToCart.user_errors[0];
    if (err) return { ok: false, error: err.message };
    if (email && !token) {
      await gql(`mutation ($cartId: String!, $email: String!) { setGuestEmailOnCart(input: { cart_id: $cartId, email: $email }) { cart { id } } }`, {
        variables: { cartId, email },
      }).catch(() => undefined);
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Le panier n’a pas pu être restauré." };
  }
}

/* ------------------------------------------------------------------ Panier latéral (survol de l'icône panier) */

export type MiniCartLine = {
  uid: string;
  name: string;
  href: string | null;
  image: string | null;
  options: string;
  quantity: number;
  rowTotal: { value: number; currency: string };
};

export type MiniCart = {
  quantity: number;
  lines: MiniCartLine[];
  subtotal: { value: number; currency: string } | null;
  freeRelay: { remaining: number; reached: boolean; percent: number } | null;
};

const MINI_CART_FIELDS = /* GraphQL */ `
  total_quantity
  items {
    uid quantity
    product { name url_key thumbnail { url } }
    prices { row_total_including_tax { value currency } }
    ... on ConfigurableCartItem { configurable_options { value_label } configured_variant { thumbnail { url } } }
  }
  prices { subtotal_including_tax { value currency } }
  myca_free_relay { remaining reached percent }
`;

type MiniCartData = {
  total_quantity: number;
  items: {
    uid: string;
    quantity: number;
    product: { name: string; url_key: string | null; thumbnail: { url: string } | null };
    prices: { row_total_including_tax: { value: number; currency: string } };
    configurable_options?: { value_label: string }[];
    configured_variant?: { thumbnail: { url: string } | null };
  }[];
  prices: { subtotal_including_tax: { value: number; currency: string } };
  myca_free_relay: { remaining: number; reached: boolean; percent: number } | null;
};

const realImage = (url?: string | null) => (url && !url.includes("/placeholder/") ? url : null);

/** Résumé léger du panier courant (sans le créer) pour le panier latéral de l'en-tête. */
export async function getMiniCart(): Promise<MiniCart> {
  const empty: MiniCart = { quantity: 0, lines: [], subtotal: null, freeRelay: null };
  const cart = await currentCart();
  if (!cart) return empty;
  try {
    const query = cart.token
      ? `{ customerCart { ${MINI_CART_FIELDS} } }`
      : `query ($id: String!) { cart(cart_id: $id) { ${MINI_CART_FIELDS} } }`;
    const data = await gql<{ customerCart?: MiniCartData; cart?: MiniCartData | null }>(query, {
      variables: cart.token ? undefined : { id: cart.cartId },
      token: cart.token,
      strict: true,
    });
    const c = data.customerCart ?? data.cart;
    if (!c) return empty;
    return {
      quantity: c.total_quantity,
      subtotal: c.prices.subtotal_including_tax,
      freeRelay: c.myca_free_relay,
      lines: c.items.map((i) => ({
        uid: i.uid,
        name: i.product.name,
        href: i.product.url_key ? `/${i.product.url_key}` : null,
        // Photo de la variante si elle existe ; sinon la photo du produit seulement s'il n'a pas d'options
        // (elle pourrait montrer une autre couleur que celle choisie).
        image:
          realImage(i.configured_variant?.thumbnail?.url) ??
          (i.configurable_options?.length ? null : realImage(i.product.thumbnail?.url)),
        options: (i.configurable_options ?? []).map((o) => o.value_label).join(" · "),
        quantity: i.quantity,
        rowTotal: i.prices.row_total_including_tax,
      })),
    };
  } catch (e) {
    if (e instanceof MagentoError) return empty;
    throw e;
  }
}
