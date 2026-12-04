import "server-only";
import { STORE_CODES, type Locale } from "./i18n/locales";
import { currentLang } from "./i18n/server";

/**
 * Client GraphQL Magento, côté serveur uniquement (le navigateur ne parle jamais directement à Magento).
 * Les URL absolues renvoyées par Magento (http://localhost:8088/media/...) sont réécrites en chemins
 * relatifs (/media/...) : le front les sert lui-même via la réécriture de next.config.ts.
 */
const ENDPOINT = `${process.env.MAGENTO_INTERNAL_URL ?? "http://localhost:8088"}/graphql`;

export class MagentoError extends Error {
  constructor(message: string, readonly category?: string) {
    super(message);
  }
  /** Jeton client absent, expiré ou révoqué. */
  get isAuth() {
    return this.category === "graphql-authorization" || this.category === "graphql-authentication";
  }
}

type GqlOptions = {
  variables?: Record<string, unknown>;
  /** Jeton client (cookie httpOnly myca_token). */
  token?: string;
  /** Lève une erreur dès qu'une erreur GraphQL est renvoyée, même avec des données partielles. */
  strict?: boolean;
  /**
   * Langue (vue de magasin Magento, en-tête Store). Par défaut, celle de la requête en cours : paramètre racine [lang]
   * dans les Server Components et les fonctions "use cache" (la langue entre dans la clé de cache), en-tête du proxy
   * dans les actions serveur et les gestionnaires de route.
   */
  lang?: Locale;
};

type GqlJson<T> = { data?: T; errors?: { message: string; extensions?: { category?: string } }[] };

/**
 * Vue de magasin absente de Magento (pas encore créée) : repli sur la vue française « default », signalé une fois par
 * vue. La vue est retentée à chaque requête, pour basculer dès sa création.
 */
const warnedStores = new Set<string>();
const STORE_NOT_FOUND = /Requested store is not found/i;

async function post<T>(store: string, query: string, variables?: Record<string, unknown>, token?: string) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Store: store,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok && res.status !== 401 && res.status !== 403) {
    throw new MagentoError(`Magento GraphQL HTTP ${res.status}`);
  }
  return (await res.json()) as GqlJson<T>;
}

export async function gql<T>(query: string, { variables, token, strict, lang }: GqlOptions = {}): Promise<T> {
  const fallback = STORE_CODES.fr;
  const store = STORE_CODES[lang ?? (await currentLang())];

  let json = await post<T>(store, query, variables, token);

  // Vue de magasin pas encore créée dans Magento : contenu français plutôt qu'une erreur (seulement pour ce cas).
  if (store !== fallback && json.errors?.some((e) => STORE_NOT_FOUND.test(e.message))) {
    if (!warnedStores.has(store)) {
      warnedStores.add(store);
      console.warn(`[magento] Vue de magasin « ${store} » introuvable : repli sur « ${fallback} ».`);
    }
    json = await post<T>(fallback, query, variables, token);
  }

  if (json.errors?.length && (strict || !json.data)) {
    throw new MagentoError(json.errors.map((e) => e.message).join(" · "), json.errors[0].extensions?.category);
  }
  return relativizeMedia(json.data as T);
}

// Adresse publique configurée dans Magento (web/unsecure/base_url).
export const PUBLIC_ORIGIN = (process.env.MAGENTO_PUBLIC_URL ?? "http://localhost:8088").replace(/\/$/, "");

function relativizeMedia<T>(value: T): T {
  if (typeof value === "string") {
    return value.replaceAll(`${PUBLIC_ORIGIN}/media/`, "/media/") as T;
  }
  if (Array.isArray(value)) {
    return value.map(relativizeMedia) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, relativizeMedia(v)]),
    ) as T;
  }
  return value;
}
