import "server-only";
import { PUBLIC_ORIGIN } from "./magento";

/*
 * Contenu Page Builder des pages CMS Magento, adapté au front au moment du rendu (aucune modification dans Magento).
 */

/** Adresses Magento sans équivalent direct dans le front, et leur page front. */
const ROUTE_MAP: Record<string, string> = {
  // Formulaire « Vérifier un passeport » (GET ?token=) : /passeport?token= redirige vers /passeport/IDENTIFIANT.
  "passeport/view/index": "/passeport",
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ORIGIN_LINK = new RegExp(`(\\s(?:href|action))="${escapeRe(PUBLIC_ORIGIN)}(/[^"]*)?"`, "g");

/**
 * Adresse Magento absolue (http://magento/faq/#livraison, …/collections.html/) → chemin du front (/faq#livraison,
 * /collections) : sans le domaine Magento, sans « / » final ni suffixe .html. Les médias (/media/…) restent servis
 * tels quels (déjà relatifs, réécriture de next.config.ts).
 */
export function toFrontPath(path: string): string {
  const [, rawPath = "", query = "", hash = ""] = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(path) ?? [];
  if (/^\/(media|static)\//.test(rawPath)) return path;
  const clean = rawPath
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.html$/, "")
    .replace(/\/+$/, "");
  const front = ROUTE_MAP[clean] ?? `/${clean}`;
  return front + query + hash.replace(/\/+$/, "");
}

/**
 * Prépare le HTML d'une page CMS pour le front :
 * - liens et formulaires internes pointant sur Magento réécrits en chemins du front ;
 * - boutons « Gérer mes cookies » (data-myca-consent-open) retirés : ils ouvrent le bandeau de consentement du
 *   thème Hyvä, qui n'existe pas dans le front (ni séparateur « · » orphelin).
 */
export function adaptCmsHtml(html: string): string {
  return html
    .replace(ORIGIN_LINK, (_, attr: string, path = "/") => `${attr}="${toFrontPath(path)}"`)
    .replace(/<button\b[^>]*\bdata-myca-consent-open\b[^>]*>[\s\S]*?<\/button>(?:\s*·\s*)?/g, "");
}

/** Contenu remplacé par un message d'erreur du filtre de gabarit Magento (directive invalide dans la page). */
export function isCmsTemplateError(html: string): boolean {
  return /^\s*Error filtering template\b/.test(html);
}
