import { NextResponse, type NextRequest } from "next/server";

/** Jeton Magento expiré ou révoqué : on efface le cookie puis retour à la connexion. */
export function GET(request: NextRequest) {
  const next = request.nextUrl.searchParams.get("next");
  const url = new URL("/customer/account/login", request.url);
  url.searchParams.set("expired", "1");
  if (next?.startsWith("/") && !next.startsWith("//")) url.searchParams.set("next", next);
  const res = NextResponse.redirect(url);
  res.cookies.delete("myca_token");
  return res;
}
