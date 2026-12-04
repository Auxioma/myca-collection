import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LANG_HEADER, localeOf, localePath, stripLocale } from "@/lib/i18n/locales";

/**
 * Aiguillage avant le rendu, pour toutes les pages :
 *
 * 1. Langue. Le français est servi sans préfixe : /polos est réécrit en interne vers /fr/polos (URL inchangée) ;
 *    /fr/polos redirige (308) vers /polos ; /en/polos, /de/polos… passent tels quels. Toute requête de page (y compris
 *    les actions serveur, envoyées à l'adresse de la page) reçoit l'en-tête x-myca-lang, lu par les actions et les
 *    gestionnaires de route qui n'ont pas accès aux paramètres racine.
 *
 * 2. Session (présence du cookie seulement), dans la langue du visiteur :
 *    - pages réservées aux clients connectés → page de connexion (avec retour à la page demandée) ;
 *    - pages de connexion / création de compte → espace client si déjà connecté.
 *    La validité réelle du jeton est vérifiée par chaque page (customerGql) : jeton expiré → session-expired.
 */
const TOKEN_COOKIE = "myca_token";
const GUEST_ONLY = ["/customer/account/login", "/customer/account/create", "/customer/account/forgotpassword"];
/** Pages protégées : chemin exact. */
const PROTECTED_EXACT = ["/customer/account", "/customer/account/edit", "/retours", "/retours/demande", "/retours/voir"];
/** Pages protégées : chemin et sous-chemins (/sales/guest/form, suivi sans compte, reste public). */
const PROTECTED_PREFIX = [
  "/customer/address",
  "/sales/order",
  "/wishlist",
  "/newsletter",
  "/review/customer",
  "/partenaire",
  "/devis",
  "/fidelite",
  "/passeport/mes",
  "/stripe/customer",
];

const underAny = (path: string, prefixes: string[]) => prefixes.some((p) => path === p || path.startsWith(`${p}/`));

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const prefixed = localeOf(pathname);

  // /fr/… : le français n'a pas de préfixe.
  if (prefixed === DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = stripLocale(pathname);
    return NextResponse.redirect(url, 308);
  }

  const lang = prefixed ?? DEFAULT_LOCALE;
  const path = prefixed ? stripLocale(pathname) : pathname;

  const loggedIn = request.cookies.has(TOKEN_COOKIE);
  if (underAny(path, GUEST_ONLY)) {
    if (loggedIn) return NextResponse.redirect(new URL(localePath(lang, "/customer/account"), request.url));
  } else if (!loggedIn && (PROTECTED_EXACT.includes(path) || underAny(path, PROTECTED_PREFIX))) {
    const url = new URL(localePath(lang, "/customer/account/login"), request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  const headers = new Headers(request.headers);
  headers.set(LANG_HEADER, lang);

  if (!prefixed) {
    const url = request.nextUrl.clone();
    url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url, { request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

export const config = {
  /*
   * Toutes les pages, sauf : fichiers internes de Next (_next), gestionnaires de route /api, médias Magento
   * (/media, réécrits par next.config.ts), fichiers de public/ (images, svg) et fichiers statiques à extension.
   */
  matcher: [
    "/((?!_next/|api/|media/|images/|svg/|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|txt|xml|js|css|map|json|webmanifest)$).*)",
  ],
};
