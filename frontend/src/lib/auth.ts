import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { gql, MagentoError } from "./magento";
import { localePath } from "./i18n/locales";
import { currentLang } from "./i18n/server";

/**
 * Session client : le jeton Magento (generateCustomerToken) est gardé dans un cookie httpOnly du front.
 * Le navigateur ne le voit jamais ; chaque requête GraphQL « client » est faite côté serveur avec ce jeton.
 */
export const TOKEN_COOKIE = "myca_token";
export const LOGIN_PATH = "/customer/account/login";

/** Durée de vie du jeton client dans Magento (oauth/access_token_lifetime/customer, en heures). */
const TOKEN_HOURS = Number(process.env.MAGENTO_CUSTOMER_TOKEN_HOURS ?? 1);

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

export async function setToken(token: string) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_HOURS * 3600,
  });
}

export async function clearToken() {
  (await cookies()).delete(TOKEN_COOKIE);
}

/** Jeton obligatoire : sans jeton, retour à la page de connexion (dans la langue du visiteur). */
export async function requireToken(next?: string): Promise<string> {
  const token = await getToken();
  if (!token) {
    const lang = await currentLang();
    redirect(localePath(lang, loginHref(next && localePath(lang, next))));
  }
  return token;
}

/**
 * Adresse de la page de connexion avec retour (next), sans préfixe de langue : passer par localePath / le composant
 * Link pour la langue. `next` doit déjà être dans la langue du visiteur (/en/wishlist).
 */
export const loginHref = (next?: string) =>
  next ? `${LOGIN_PATH}?next=${encodeURIComponent(next)}` : LOGIN_PATH;

/**
 * Requête GraphQL au nom du client connecté. Jeton expiré ou révoqué : retour à la connexion
 * (la route session-expired efface le cookie périmé).
 */
export async function customerGql<T>(query: string, variables?: Record<string, unknown>, next?: string): Promise<T> {
  const token = await requireToken(next);
  try {
    return await gql<T>(query, { variables, token, strict: true });
  } catch (e) {
    if (e instanceof MagentoError && e.isAuth) {
      const lang = await currentLang();
      const back = next && localePath(lang, next);
      redirect(localePath(lang, `/customer/account/session-expired${back ? `?next=${encodeURIComponent(back)}` : ""}`));
    }
    throw e;
  }
}

/** Vérifie seulement que le jeton est encore valide (pour l'en-tête, les redirections…). */
export async function isLoggedIn(): Promise<boolean> {
  const token = await getToken();
  if (!token) return false;
  try {
    await gql(`{ customer { email } }`, { token, strict: true });
    return true;
  } catch {
    return false;
  }
}
