import { NextResponse, type NextRequest } from "next/server";

/**
 * Aiguillage rapide avant le rendu, sur la seule présence du cookie de session :
 * - pages réservées aux clients connectés → page de connexion (avec retour à la page demandée) ;
 * - pages de connexion / création de compte → espace client si déjà connecté.
 * La validité réelle du jeton est vérifiée par chaque page (customerGql) : jeton expiré → /customer/account/session-expired.
 */
const TOKEN_COOKIE = "myca_token";
const GUEST_ONLY = ["/customer/account/login", "/customer/account/create", "/customer/account/forgotpassword"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loggedIn = request.cookies.has(TOKEN_COOKIE);

  if (GUEST_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return loggedIn ? NextResponse.redirect(new URL("/customer/account", request.url)) : NextResponse.next();
  }

  if (!loggedIn) {
    const url = new URL("/customer/account/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/customer/account",
    "/customer/account/edit",
    "/customer/account/login",
    "/customer/account/create",
    "/customer/account/forgotpassword",
    "/customer/address/:path*",
    // /sales/guest/form (suivi de commande sans compte) reste public.
    "/sales/order/:path*",
    "/wishlist/:path*",
    "/newsletter/:path*",
    "/review/customer/:path*",
    "/retours",
    "/retours/demande",
    "/retours/voir",
    "/partenaire/:path*",
    "/devis/:path*",
    "/fidelite/:path*",
    "/passeport/mes/:path*",
    "/stripe/customer/:path*",
  ],
};
