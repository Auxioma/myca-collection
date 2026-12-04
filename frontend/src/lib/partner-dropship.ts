import "server-only";
import { partnerGql } from "./partner";

/**
 * M17 « Passer une commande » (Myca_Dropship, etc/schema.graphqls). La commande en cours est le panier actif du
 * client dans Magento, recalculé par le serveur à chaque étape (tarifs partenaires, minimums, stock vendable).
 */

export type OrderLine = {
  product_id: number;
  color_id: number;
  name: string;
  color: string;
  sizes: string[];
  qty: number;
  total_excl_tax: number;
};

export type Recipient = {
  firstname: string;
  lastname: string;
  street: string;
  postcode: string;
  city: string;
  country_id: string;
  telephone: string;
};

export type OrderState = {
  mode: string;
  modes: string[];
  lines: OrderLine[];
  totals: {
    public_excl_tax: number;
    discount: number;
    subtotal_excl_tax: number;
    shipping: number;
    shipping_known: boolean;
    tax: number;
    grand_total: number;
  };
  recipient: Recipient | null;
  declared_sale_amount: number | null;
  issues: string[];
  payment_methods: { code: string; title: string }[];
};

export type OrderModel = {
  id: number;
  name: string;
  sku: string;
  category: string;
  collection: string;
  tagline: string;
  image: string;
  colors: { id: number; label: string; hex: string }[];
  sizes: { id: number; label: string }[];
  stock: { color_id: number; size_id: number; qty: number }[];
  available: number;
  public_price: number;
  public_price_excl_tax: number;
};

export type OrderConditions = {
  dropship: number;
  stock_tiers: { min_qty: number; discount: number }[];
  stock_minimum: number;
  dropship_shipping: number;
  stock_shipping: number;
  stock_free_from: number;
  contract: { dropship: number | null; stock: number | null };
};

export type OrderFormData = {
  state: OrderState;
  models: OrderModel[];
  conditions: OrderConditions;
  countries: { code: string; name: string }[];
  boutique_address: string;
};

export type OrderResult = { ok: boolean; message: string | null; state: OrderState | null };
export type PlaceResult = { ok: boolean; message: string | null; order_number: string | null; redirect_url: string | null; state: OrderState | null };

export const STATE_FIELDS = `mode modes
  lines { product_id color_id name color sizes qty total_excl_tax }
  totals { public_excl_tax discount subtotal_excl_tax shipping shipping_known tax grand_total }
  recipient { firstname lastname street postcode city country_id telephone }
  declared_sale_amount issues payment_methods { code title }`;

export async function getOrderForm(): Promise<OrderFormData> {
  const data = await partnerGql<{ mycaPartnerOrderForm: OrderFormData }>(
    `{ mycaPartnerOrderForm {
      state { ${STATE_FIELDS} }
      models { id name sku category collection tagline image colors { id label hex } sizes { id label }
        stock { color_id size_id qty } available public_price public_price_excl_tax }
      conditions { dropship stock_tiers { min_qty discount } stock_minimum dropship_shipping stock_shipping stock_free_from
        contract { dropship stock } }
      countries { code name }
      boutique_address
    } }`,
    undefined,
    "/partenaire/commander",
  );
  return data.mycaPartnerOrderForm;
}
