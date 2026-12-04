"use server";

import { cookies } from "next/headers";
import { CART_COOKIE, ensureCart } from "@/lib/cart";
import { gql, MagentoError } from "@/lib/magento";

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
    return { ok: true, message: "Produit ajouté au panier.", quantity: data.addProductsToCart.cart.total_quantity };
  } catch {
    return { ok: false, message: "L’ajout au panier a échoué, réessayez." };
  }
}
