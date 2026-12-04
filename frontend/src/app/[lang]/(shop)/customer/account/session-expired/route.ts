import { NextResponse, type NextRequest } from "next/server";
import { isLocale, localePath } from "@/lib/i18n/locales";

/** Jeton Magento expiré ou révoqué : on efface le cookie puis retour à la connexion. */
export async function GET(request: NextRequest, ctx: RouteContext<"/[lang]/customer/account/session-expired">) {
  const { lang: raw } = await ctx.params;
  const lang = isLocale(raw) ? raw : "fr";
  const next = request.nextUrl.searchParams.get("next");
  const url = new URL(localePath(lang, "/customer/account/login"), request.url);
  url.searchParams.set("expired", "1");
  if (next?.startsWith("/") && !next.startsWith("//")) url.searchParams.set("next", next);
  const res = NextResponse.redirect(url);
  res.cookies.delete("myca_token");
  return res;
}
