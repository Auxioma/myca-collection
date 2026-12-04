import "server-only";
import { cookies } from "next/headers";
import { getToken } from "./auth";
import { gql, MagentoError } from "./magento";

/**
 * Identifiant du panier Magento, conservé dans un cookie httpOnly du front.
 * Invité : panier createGuestCart. Client connecté : son panier customerCart (fusionné à la connexion),
 * toujours interrogé avec le jeton client.
 */
export const CART_COOKIE = "myca_cart";

export async function getCartId(): Promise<string | undefined> {
  return (await cookies()).get(CART_COOKIE)?.value;
}

export async function setCartId(id: string) {
  (await cookies()).set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

/** Panier du client connecté (créé par Magento s'il n'existe pas). */
export async function getCustomerCartId(token: string): Promise<string> {
  const data = await gql<{ customerCart: { id: string } }>(`{ customerCart { id } }`, { token, strict: true });
  return data.customerCart.id;
}

/** Panier à utiliser pour la requête en cours, avec le jeton à joindre s'il s'agit d'un panier client. */
export async function ensureCart(): Promise<{ cartId: string; token?: string }> {
  const token = await getToken();
  if (token) {
    try {
      const cartId = await getCustomerCartId(token);
      if ((await getCartId()) !== cartId) await setCartId(cartId);
      return { cartId, token };
    } catch (e) {
      // Jeton expiré : on continue en invité.
      if (!(e instanceof MagentoError) || !e.isAuth) throw e;
    }
  }
  const existing = await getCartId();
  if (existing) return { cartId: existing };
  const data = await gql<{ createGuestCart: { cart: { id: string } } }>(
    `mutation { createGuestCart { cart { id } } }`,
  );
  const id = data.createGuestCart.cart.id;
  await setCartId(id);
  return { cartId: id };
}

/** Nombre d'articles du panier (0 si pas de panier ou panier expiré). */
export async function getCartQuantity(): Promise<number> {
  const [cookieId, token] = await Promise.all([getCartId(), getToken()]);
  try {
    // Client connecté : son panier actif (après une commande, Magento en crée un nouveau).
    if (token) {
      const data = await gql<{ customerCart: { total_quantity: number } }>(`{ customerCart { total_quantity } }`, { token, strict: true });
      return data.customerCart.total_quantity;
    }
    const id = cookieId;
    if (!id) return 0;
    const data = await gql<{ cart: { total_quantity: number } | null }>(
      `query ($id: String!) { cart(cart_id: $id) { total_quantity } }`,
      { variables: { id }, token },
    );
    return data.cart?.total_quantity ?? 0;
  } catch (e) {
    if (e instanceof MagentoError) return 0;
    throw e;
  }
}
