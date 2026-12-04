import "server-only";
import { partnerGql } from "./partner";

/**
 * M21 « Mes marges & ventes » (Myca_PartnerSales, etc/schema.graphqls). Montants, pourcentages et libellés
 * arrivent formatés par Magento : le front ne fait que les afficher. Jamais mis en cache (données partenaire).
 */

export const MARGIN_VIEWS = ["ensemble", "ventes", "produits", "prix"] as const;
export type MarginView = (typeof MARGIN_VIEWS)[number];
export const MARGIN_PERIODS = [30, 90, 365] as const;

export type MarginKpi = { icon: string; label: string; value: string; detail: string | null; variation: number | null };
export type MarginBar = { name: string; percent: number; label: string; negative: boolean | null };
export type MarginProduct = {
  rank: number;
  name: string;
  qty: string;
  unit_sale: string;
  unit_cost: string;
  margin: string;
  rate: string;
  rate_positive: boolean;
};
export type MarginOrder = {
  order_id: number;
  increment_id: string;
  date: string;
  qty: string;
  cost: string;
  sale: string;
  source: string | null;
  source_label: string;
  declared_value: string;
};
export type MarginModel = { product_id: number; name: string; price: string };
export type MarginMonth = { month: string; label: string; short_label: string; amount: number; amount_formatted: string };

export type Margins = {
  period: number;
  period_label: string;
  periods: { value: number; label: string }[];
  kpis: MarginKpi[];
  chart: { axis_max: number; axis_labels: string[]; months: MarginMonth[] };
  shares: MarginBar[];
  rates: MarginBar[];
  products: MarginProduct[];
  profitability: { margin_per_item: string; cost: string; margin: string; rate: string; positive: boolean };
  orders: MarginOrder[];
  models: MarginModel[];
  is_owner: boolean;
  public_fallback: boolean;
};

export function parseView(value: unknown): MarginView {
  const v = Array.isArray(value) ? value[0] : value;
  return MARGIN_VIEWS.includes(v as MarginView) ? (v as MarginView) : "ensemble";
}

export function parsePeriod(value: unknown): number {
  const v = Number(Array.isArray(value) ? value[0] : value);
  return (MARGIN_PERIODS as readonly number[]).includes(v) ? v : 30;
}

/** URL de la page, sans les valeurs par défaut (comme la page Hyvä). */
export function marginsHref(view: MarginView, period: number): string {
  const q = new URLSearchParams();
  if (view !== "ensemble") q.set("vue", view);
  if (period !== 30) q.set("periode", String(period));
  const s = q.toString();
  return s ? `/partenaire/marges?${s}` : "/partenaire/marges";
}

/** Champs demandés selon la vue : les indicateurs toujours, le reste à la demande. */
const VIEW_FIELDS: Record<MarginView, string> = {
  ensemble: `chart { axis_max axis_labels months { month label short_label amount amount_formatted } }
    shares { name percent label } rates { name percent label negative }
    products { rank name qty unit_sale unit_cost margin rate rate_positive }
    profitability { margin_per_item cost margin rate positive }`,
  produits: "products { rank name qty unit_sale unit_cost margin rate rate_positive }",
  ventes: "orders { order_id increment_id date qty cost sale source source_label declared_value }",
  prix: "models { product_id name price } is_owner",
};

export async function getMargins(view: MarginView, period: number): Promise<Margins> {
  const data = await partnerGql<{ mycaPartnerMargins: Margins }>(
    `query ($period: Int) { mycaPartnerMargins(period: $period) {
      period period_label periods { value label } public_fallback
      kpis { icon label value detail variation }
      ${VIEW_FIELDS[view]}
    } }`,
    { period },
    marginsHref(view, period),
  );
  return data.mycaPartnerMargins;
}

export async function getSalesCsv(): Promise<{ filename: string; content: string }> {
  const data = await partnerGql<{ mycaPartnerSalesCsv: { filename: string; content: string } }>(
    `{ mycaPartnerSalesCsv { filename content } }`,
    undefined,
    "/partenaire/marges",
  );
  return data.mycaPartnerSalesCsv;
}
