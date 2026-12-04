import "server-only";
import { cacheLife } from "next/cache";
import { gql } from "./magento";
import { partnerGql } from "./partner";

/**
 * Pages cœur de l'espace partenaire (Myca_Partner) : tableau de bord, commandes, livraisons, factures, clients,
 * profil, paramètres, et candidature publique. Les résolveurs renvoient des données prêtes à afficher
 * (libellés, tons, montants et dates formatés) : le front ne fait que rendre. Jamais mis en cache.
 */

export type Tone = "success" | "warning" | "info" | "danger" | "neutral" | "premium";
export type Badge = { label: string; tone: Tone | string };
export type Kpi = { icon: string; label: string; value: string; detail: string | null; url: string | null; variation: number | null };
export type Filter = { code: string; label: string; icon: string; count: number };
export type Option = { code: string; label: string };
export type Line = {
  label: string;
  value: string;
  icon: string | null;
  tone: string | null;
  emphasis: boolean;
  separated: boolean;
  variation: number | null;
};
export type Step = { code: string; label: string; done: boolean; date: string | null };
export type Toggle = { code: string; label: string; enabled: boolean };

const KPI = "kpis { icon label value detail url variation }";
const FILTERS = "filters { code label icon count }";
const LINE = "label value icon tone emphasis separated variation";
const STEPS = "steps { code label done date }";
const ORDER_ROW = `id number date recipient mode { label tone } first_item_name first_item_image products_label qty_label
  amount_excl_tax status { label tone } shipping_label invoice_id`;

export type OrderRow = {
  id: number;
  number: string;
  date: string;
  recipient: string;
  mode: Badge | null;
  first_item_name: string | null;
  first_item_image: string | null;
  products_label: string;
  qty_label: string;
  amount_excl_tax: string;
  status: Badge;
  shipping_label: string;
  invoice_id: number | null;
};

export type Dashboard = {
  kpis: Kpi[];
  last_orders: OrderRow[];
  performance: Line[];
  top_products: { rank: number; name: string; image_url: string | null; orders_label: string }[];
};

export async function getDashboard(): Promise<Dashboard> {
  const d = await partnerGql<{ mycaPartnerDashboard: Dashboard }>(`{ mycaPartnerDashboard {
    ${KPI} last_orders { ${ORDER_ROW} } performance { ${LINE} } top_products { rank name image_url orders_label }
  } }`, undefined, "/partenaire");
  return d.mycaPartnerDashboard;
}

export type OrderItem = { name: string; sku: string; qty: string; price: string | null; row_total: string | null };

export type Orders = {
  status: string;
  period: string;
  search: string;
  kpis: Kpi[];
  filters: Filter[];
  periods: Option[];
  orders: OrderRow[];
  selected: {
    id: number;
    number: string;
    image_url: string | null;
    items: OrderItem[];
    delivery: string | null;
    totals: Line[];
    steps: Step[];
    invoice_id: number | null;
    can_request_return: boolean;
  } | null;
};

export async function getOrders(args: { status?: string; period?: string; search?: string; selected?: number }): Promise<Orders> {
  const d = await partnerGql<{ mycaPartnerOrders: Orders }>(
    `query ($status: String, $period: String, $search: String, $selected: Int) {
      mycaPartnerOrders(status: $status, period: $period, search: $search, selected: $selected) {
        status period search ${KPI} ${FILTERS} periods { code label } orders { ${ORDER_ROW} }
        selected { id number image_url items { name sku qty price row_total } delivery totals { ${LINE} } ${STEPS} invoice_id can_request_return }
      } }`,
    args,
    "/partenaire/commandes",
  );
  return d.mycaPartnerOrders;
}

export type Shipments = {
  status: string;
  search: string;
  kpis: Kpi[];
  filters: Filter[];
  shipments: {
    id: number;
    order_id: number;
    number: string;
    track_number: string;
    carrier: string;
    destination: string;
    date: string;
    status: Badge;
  }[];
  selected: { id: number; order_id: number; number: string; product_label: string | null; image_url: string | null; details: Line[]; steps: Step[] } | null;
};

export async function getShipments(args: { status?: string; search?: string; selected?: number }): Promise<Shipments> {
  const d = await partnerGql<{ mycaPartnerShipments: Shipments }>(
    `query ($status: String, $search: String, $selected: Int) {
      mycaPartnerShipments(status: $status, search: $search, selected: $selected) {
        status search ${KPI} ${FILTERS}
        shipments { id order_id number track_number carrier destination date status { label tone } }
        selected { id order_id number product_label image_url details { ${LINE} } ${STEPS} }
      } }`,
    args,
    "/partenaire/livraisons",
  );
  return d.mycaPartnerShipments;
}

export type Invoices = {
  status: string;
  search: string;
  kpis: Kpi[];
  filters: Filter[];
  invoices: { id: number; number: string; date: string; order_label: string; amount_excl_tax: string; tax: string; total: string; status: Badge }[];
  selected: { id: number; number: string; order_id: number; status: Badge; items: OrderItem[]; summary: Line[] } | null;
};

export async function getInvoices(args: { status?: string; search?: string; selected?: number }): Promise<Invoices> {
  const d = await partnerGql<{ mycaPartnerInvoices: Invoices }>(
    `query ($status: String, $search: String, $selected: Int) {
      mycaPartnerInvoices(status: $status, search: $search, selected: $selected) {
        status search ${KPI} ${FILTERS}
        invoices { id number date order_label amount_excl_tax tax total status { label tone } }
        selected { id number order_id status { label tone } items { name sku qty price row_total } summary { ${LINE} } }
      } }`,
    args,
    "/partenaire/factures",
  );
  return d.mycaPartnerInvoices;
}

export async function getInvoicePdf(id: number) {
  const d = await partnerGql<{ mycaPartnerInvoicePdf: { filename: string; mime_type: string; content_base64: string } }>(
    `query ($id: Int!) { mycaPartnerInvoicePdf(id: $id) { filename mime_type content_base64 } }`,
    { id },
    "/partenaire/factures",
  );
  return d.mycaPartnerInvoicePdf;
}

export type Customers = {
  segment: string;
  search: string;
  kpis: Kpi[];
  filters: Filter[];
  customers: {
    id: string;
    name: string;
    initials: string;
    email: string;
    location: string;
    orders_label: string;
    sales: string;
    last_order: string;
    status: Badge;
  }[];
  selected: {
    id: string;
    name: string;
    initials: string;
    email: string;
    phone: string | null;
    location: string;
    loyal: boolean;
    order_count: number;
    orders: { id: number; number: string; date: string; status: Badge }[];
    stats: Line[];
  } | null;
};

export async function getCustomers(args: { segment?: string; search?: string; selected?: string }): Promise<Customers> {
  const d = await partnerGql<{ mycaPartnerCustomers: Customers }>(
    `query ($segment: String, $search: String, $selected: String) {
      mycaPartnerCustomers(segment: $segment, search: $search, selected: $selected) {
        segment search ${KPI} ${FILTERS}
        customers { id name initials email location orders_label sales last_order status { label tone } }
        selected { id name initials email phone location loyal order_count orders { id number date status { label tone } } stats { ${LINE} } }
      } }`,
    args,
    "/partenaire/clients",
  );
  return d.mycaPartnerCustomers;
}

export type Profile = {
  can_edit: boolean;
  code: string;
  company_name: string;
  status: Badge;
  partnership: Badge;
  sales_modes: Toggle[];
  logo_url: string | null;
  street: string;
  postcode: string;
  city: string;
  country_id: string;
  phone: string;
  email: string;
  description: string;
  description_max: number;
  opening_date: string;
  siret_vat: string;
  show_in_directory: boolean;
  switches: Toggle[];
  completion: number;
  countries: Option[];
};

export const PROFILE_FIELDS = `can_edit code company_name status { label tone } partnership { label tone } sales_modes { code label enabled }
  logo_url street postcode city country_id phone email description description_max opening_date siret_vat show_in_directory
  switches { code label enabled } completion countries { code label }`;

export async function getProfile(): Promise<Profile> {
  const d = await partnerGql<{ mycaPartnerProfile: Profile }>(`{ mycaPartnerProfile { ${PROFILE_FIELDS} } }`, undefined, "/partenaire/profil");
  return d.mycaPartnerProfile;
}

export type Settings = {
  is_owner: boolean;
  general: Line[];
  notifications: Toggle[];
  users: { name: string; initials: string; email: string; role: Badge; status: Badge; is_current: boolean }[];
};

export async function getSettings(): Promise<Settings> {
  const d = await partnerGql<{ mycaPartnerSettings: Settings }>(
    `{ mycaPartnerSettings { is_owner general { ${LINE} } notifications { code label enabled }
      users { name initials email role { label tone } status { label tone } is_current } } }`,
    undefined,
    "/partenaire/parametres",
  );
  return d.mycaPartnerSettings;
}

export type ApplicationForm = {
  countries: Option[];
  default_country: string;
  volumes: Option[];
  sales_modes: Option[];
  terms_url: string | null;
};

/** Formulaire public « Devenir partenaire » : sans jeton, configuration de la boutique (mise en cache). */
export async function getApplicationForm(): Promise<ApplicationForm> {
  "use cache";
  cacheLife("hours");
  const d = await gql<{ mycaPartnerApplicationForm: ApplicationForm }>(
    `{ mycaPartnerApplicationForm { countries { code label } default_country volumes { code label } sales_modes { code label } terms_url } }`,
  );
  return d.mycaPartnerApplicationForm;
}

/** Lecture d'un paramètre d'URL (premier si répété). */
export function param(sp: Record<string, string | string[] | undefined>, key: string): string | undefined {
  const v = sp[key];
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.trim() !== "" ? s.trim() : undefined;
}

export function intParam(sp: Record<string, string | string[] | undefined>, key: string): number | undefined {
  const n = Number(param(sp, key));
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

/** Construit une URL de page avec ses paramètres (valeurs vides ignorées). */
export function href(path: string, query: Record<string, string | number | null | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== null && v !== undefined && v !== "") qs.set(k, String(v));
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}
