import { getSalesCsv } from "@/lib/partner-sales";

/**
 * « Export CSV » de Mes marges & ventes : le CSV est produit par Magento (mycaPartnerSalesCsv, jeton du client)
 * et servi en téléchargement. Sans session ou sans accès partenaire, partnerGql redirige.
 */
export async function GET() {
  const { filename, content } = await getSalesCsv();
  const body = new Blob([content], { type: "text/csv; charset=UTF-8" }).stream();
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=UTF-8",
      "Content-Disposition": `attachment; filename="${filename.replace(/[^\w.-]/g, "_")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
