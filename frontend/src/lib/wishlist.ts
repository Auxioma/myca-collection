import "server-only";
import { getToken } from "./auth";
import { gql, MagentoError } from "./magento";

/**
 * Favoris (liste de souhaits Magento) vus depuis une fiche produit.
 * Jamais mis en cache : données propres au client connecté, relues à chaque requête avec son jeton.
 */
export type WishlistStatus = {
  /** Jeton présent et accepté par Magento. */
  loggedIn: boolean;
  /** Le produit (parent pour un configurable) figure déjà dans les favoris. */
  active: boolean;
};

type WishlistData = { customer: { wishlists: { id: string; items_v2: { items: ({ id: string; product: { sku: string } | null } | null)[] } }[] } };

/*
 * Pas de child_sku dans la requête : Magento lève une erreur sur ce champ pour les configurables ajoutés sans options.
 * Pour un configurable, product.sku est toujours le SKU du parent, quelle que soit la déclinaison mise en favori.
 */
const QUERY = `{ customer { wishlists { id items_v2(pageSize: 100) { items { id product { sku } } } } } }`;

/** Liste du client (la première, comme l'espace client) ; null si la liste n'existe pas. */
export async function readWishlist(token: string) {
  const data = await gql<WishlistData>(QUERY, { token, strict: true });
  const list = data.customer.wishlists[0];
  if (!list) return null;
  return { id: list.id, items: list.items_v2.items.filter((i): i is { id: string; product: { sku: string } } => Boolean(i?.product)) };
}

/** État du cœur d'une fiche produit. Jeton absent ou expiré : visiteur (le cœur mène alors à la connexion). */
export async function getWishlistStatus(sku: string): Promise<WishlistStatus> {
  const token = await getToken();
  if (!token) return { loggedIn: false, active: false };
  try {
    const list = await readWishlist(token);
    return { loggedIn: true, active: Boolean(list?.items.some((i) => i.product.sku === sku)) };
  } catch (e) {
    if (!(e instanceof MagentoError && e.isAuth)) console.error("getWishlistStatus", sku, e instanceof Error ? e.message : e);
    return { loggedIn: false, active: false };
  }
}
