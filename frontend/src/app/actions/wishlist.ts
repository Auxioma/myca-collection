"use server";

import { redirect } from "next/navigation";
import { getToken, loginHref } from "@/lib/auth";
import { gql, MagentoError } from "@/lib/magento";
import { readWishlist } from "@/lib/wishlist";
import { currentLang, getDictionary } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n/locales";

/**
 * Cœur des fiches produit : ajout aux favoris Magento (addProductsToWishlist) ou retrait (removeProductsFromWishlist).
 * Visiteur, ou jeton expiré : direction la connexion, avec retour à la fiche produit.
 */
export type WishlistResult = { ok: true; active: boolean; message: string } | { ok: false; message: string };

export type WishlistInput = {
  /** SKU du produit affiché (parent pour un configurable). */
  sku: string;
  /** SKU de la déclinaison choisie (configurable dont couleur et taille sont choisies). */
  variantSku?: string;
  /** true : retirer le produit des favoris ; false : l'ajouter. */
  remove: boolean;
  /** Chemin de la fiche produit, pour le retour après connexion. */
  path: string;
};

const safePath = (p: string) => (p.startsWith("/") && !p.startsWith("//") ? p : "/");

export async function toggleWishlist(input: WishlistInput): Promise<WishlistResult> {
  const path = safePath(input.path);
  const lang = await currentLang();
  const token = await getToken();
  // path : adresse de la fiche dans la langue du visiteur (déjà préfixée hors français).
  if (!token) redirect(localePath(lang, loginHref(path)));
  const d = (await getDictionary(lang)).product;

  try {
    const list = await readWishlist(token);
    if (!list) return { ok: false, message: d.wishlistMissing };

    if (input.remove) {
      const ids = list.items.filter((i) => i.product.sku === input.sku).map((i) => i.id);
      if (ids.length) {
        const r = await gql<{ removeProductsFromWishlist: { user_errors: { message: string }[] } }>(
          `mutation ($w: ID!, $i: [ID!]!) { removeProductsFromWishlist(wishlistId: $w, wishlistItemsIds: $i) { user_errors { message } } }`,
          { variables: { w: list.id, i: ids }, token, strict: true },
        );
        const err = r.removeProductsFromWishlist.user_errors[0];
        if (err) return { ok: false, message: err.message };
      }
      return { ok: true, active: false, message: d.wishlistRemoved };
    }

    // Déclinaison choisie : SKU enfant + SKU parent (Magento garde le configurable avec ses options).
    const item = input.variantSku ? { sku: input.variantSku, parent_sku: input.sku, quantity: 1 } : { sku: input.sku, quantity: 1 };
    const r = await gql<{ addProductsToWishlist: { user_errors: { message: string }[] } }>(
      `mutation ($w: ID!, $i: [WishlistItemInput!]!) { addProductsToWishlist(wishlistId: $w, wishlistItems: $i) { user_errors { message } } }`,
      { variables: { w: list.id, i: [item] }, token, strict: true },
    );
    const err = r.addProductsToWishlist.user_errors[0];
    if (err) return { ok: false, message: err.message };
    return { ok: true, active: true, message: d.wishlistAdded };
  } catch (e) {
    if (e instanceof MagentoError && e.isAuth) {
      // Jeton expiré ou révoqué : la route efface le cookie puis renvoie à la connexion.
      redirect(localePath(lang, `/customer/account/session-expired?next=${encodeURIComponent(path)}`));
    }
    console.error("toggleWishlist", input.sku, e instanceof Error ? e.message : e);
    return { ok: false, message: d.wishlistFailed };
  }
}
