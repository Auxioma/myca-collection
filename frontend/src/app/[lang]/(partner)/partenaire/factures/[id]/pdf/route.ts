import type { NextRequest } from "next/server";
import { getInvoicePdf } from "@/lib/partner-core";
import { MagentoError } from "@/lib/magento";

/**
 * PDF d'une facture de la boutique, généré par Magento (mycaPartnerInvoicePdf) avec le jeton du client
 * (cookie httpOnly) : le navigateur ne parle jamais à Magento. Facture d'une autre boutique : 404.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/[lang]/partenaire/factures/[id]/pdf">) {
  const { id } = await ctx.params;
  const invoiceId = Number(id);
  if (!Number.isInteger(invoiceId) || invoiceId <= 0) return new Response("Facture introuvable.", { status: 404 });
  try {
    const file = await getInvoicePdf(invoiceId);
    const body = Buffer.from(file.content_base64, "base64");
    return new Response(body, {
      headers: {
        "Content-Type": file.mime_type,
        "Content-Length": String(body.length),
        "Content-Disposition": `attachment; filename="${file.filename.replace(/[^\w.-]/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    if (e instanceof MagentoError) return new Response("Facture introuvable.", { status: 404 });
    throw e;
  }
}
