import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "@/lib/auth";
import { gql, MagentoError } from "@/lib/magento";
import { QUOTE_PDF_QUERY } from "@/lib/quote";

/**
 * Téléchargement du PDF figé d'un devis, au nom du client connecté (Magento vérifie que le devis est le sien et
 * l'empreinte du fichier). Jamais mis en cache.
 */
export async function GET(request: NextRequest) {
  const id = Number(request.nextUrl.searchParams.get("id"));
  const back = `/devis${id ? `?devis=${id}` : ""}`;
  const token = await getToken();
  if (!token) {
    return NextResponse.redirect(new URL(`/customer/account/login?next=${encodeURIComponent(back)}`, request.url));
  }
  if (!id) return new NextResponse("Ce devis est introuvable.", { status: 404 });
  try {
    const data = await gql<{ mycaQuotePdf: { filename: string; content_base64: string } }>(QUOTE_PDF_QUERY, {
      variables: { id },
      token,
      strict: true,
    });
    const { filename, content_base64 } = data.mycaQuotePdf;
    const pdf = Buffer.from(content_base64, "base64");
    return new NextResponse(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename.replace(/[^\w.-]/g, "_")}"`,
        "Content-Length": String(pdf.length),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    if (e instanceof MagentoError && e.isAuth) {
      return NextResponse.redirect(new URL(`/customer/account/session-expired?next=${encodeURIComponent(back)}`, request.url));
    }
    if (e instanceof MagentoError) {
      return new NextResponse(e.message || "Le PDF de ce devis n’est pas disponible.", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    throw e;
  }
}
