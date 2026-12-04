import "server-only";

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
};

export async function gql<T>(query: string, { variables, token, strict }: GqlOptions = {}): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Store: "default",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok && res.status !== 401 && res.status !== 403) {
    throw new MagentoError(`Magento GraphQL HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    data?: T;
    errors?: { message: string; extensions?: { category?: string } }[];
  };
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
