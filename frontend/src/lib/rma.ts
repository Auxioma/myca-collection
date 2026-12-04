import "server-only";
import { cookies } from "next/headers";
import { customerGql } from "./auth";
import { gql } from "./magento";
import { partnerGql } from "./partner";

/**
 * Retours, échanges et SAV (module Myca_Rma, etc/schema.graphqls). Les résolveurs renvoient des données prêtes à
 * afficher (libellés, tons, dates, montants) ; rien n'est mis en cache : ce sont des données personnelles.
 * - client connecté : customerGql (jeton) ;
 * - client sans compte : référence + e-mail + nom gardés dans un cookie httpOnly limité à /retours/invite ;
 * - boutique : partnerGql (partenaire actif).
 */

export type Tone = "success" | "warning" | "info" | "danger" | "neutral";
export type RmaBadge = { code: string; label: string; tone: Tone };

export type RmaRow = {
  id: number;
  increment_id: string;
  created_at: string;
  order_number: string;
  type: RmaBadge;
  reason_label: string;
  status: RmaBadge;
  is_open: boolean;
  refunded: string | null;
  first_item: string | null;
  items_count: number;
};

export type RmaDetail = RmaRow & {
  order_id: number;
  origin: string;
  origin_label: string;
  comment: string | null;
  items: { name: string; sku: string; qty: number; exchange_wish: string | null; condition_label: string | null }[];
  steps: { label: string; state: "done" | "current" | "upcoming"; date: string | null }[];
  messages: { author_label: string; is_staff: boolean; date: string; message: string }[];
  refund_rule: string;
  actions: ("annuler" | "expedie")[];
  can_declare_partner_refund: boolean;
  partner_refund_label: string | null;
  image_url: string | null;
};

export type RmaForm = {
  order_id: number;
  order_number: string;
  order_date: string;
  origin: string | null;
  origin_label: string | null;
  blocking: string[];
  types: { code: string; label: string; help: string; disabled: boolean; reasons: { value: string; label: string }[] }[];
  default_type: string;
  return_closed_notice: string | null;
  store_notice: string | null;
  needs_origin: boolean;
  items: { order_item_id: number; name: string; sku: string; max_qty: number; availability: string }[];
  deadline: string;
  warranty_deadline: string | null;
  info_note: string;
};

export type PartnerReturnsPage = {
  total_count: number;
  filter: string;
  period: string;
  query: string;
  kpis: { icon: string; label: string; value: string; detail: string | null }[];
  filters: { code: string; icon: string; label: string; count: number }[];
  periods: { value: string; label: string }[];
  rows: RmaRow[];
  selected: RmaDetail | null;
};

export type GuestCredentials = { order_number: string; email: string; lastname: string };

const ROW = `id increment_id created_at order_number type { code label tone } reason_label status { code label tone } is_open refunded first_item items_count`;
const DETAIL = `${ROW} order_id origin origin_label comment
  items { name sku qty exchange_wish condition_label }
  steps { label state date }
  messages { author_label is_staff date message }
  refund_rule actions can_declare_partner_refund partner_refund_label image_url`;
const FORM = `order_id order_number order_date origin origin_label blocking
  types { code label help disabled reasons { value label } }
  default_type return_closed_notice store_notice needs_origin
  items { order_item_id name sku max_qty availability }
  deadline warranty_deadline info_note`;

/** Commande visée par « Demander un retour » : ?commande=<id> (liens Hyvä) ou ?numero=<référence> (front). */
export function orderRef(sp: Record<string, string | string[] | undefined>) {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const id = Number(one(sp.commande));
  return { order_id: Number.isInteger(id) && id > 0 ? id : null, order_number: one(sp.numero) || null };
}

// Client connecté --------------------------------------------------------------------------------------------

export async function getCustomerReturns(): Promise<RmaRow[]> {
  return (await customerGql<{ mycaCustomerReturns: RmaRow[] }>(`{ mycaCustomerReturns { ${ROW} } }`, undefined, "/retours")).mycaCustomerReturns;
}

export async function getCustomerReturn(id: number): Promise<RmaDetail> {
  return (
    await customerGql<{ mycaCustomerReturn: RmaDetail }>(`query ($id: Int!) { mycaCustomerReturn(id: $id) { ${DETAIL} } }`, { id }, `/retours/voir?id=${id}`)
  ).mycaCustomerReturn;
}

export async function getCustomerReturnForm(ref: { order_id: number | null; order_number: string | null }): Promise<RmaForm> {
  return (
    await customerGql<{ mycaCustomerReturnForm: RmaForm }>(
      `query ($order_id: Int, $order_number: String) { mycaCustomerReturnForm(order_id: $order_id, order_number: $order_number) { ${FORM} } }`,
      ref,
      "/retours",
    )
  ).mycaCustomerReturnForm;
}

// Client sans compte -----------------------------------------------------------------------------------------

export const GUEST_COOKIE = "myca_rma_guest";
export const GUEST_PATH = "/retours/invite";

export async function getGuestCredentials(): Promise<GuestCredentials | null> {
  const raw = (await cookies()).get(GUEST_COOKIE)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<GuestCredentials>;
    return v.order_number && v.email && v.lastname ? { order_number: v.order_number, email: v.email, lastname: v.lastname } : null;
  } catch {
    return null;
  }
}

export async function setGuestCredentials(guest: GuestCredentials) {
  (await cookies()).set(GUEST_COOKIE, JSON.stringify(guest), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: GUEST_PATH,
    maxAge: 3600,
  });
}

export async function clearGuestCredentials() {
  (await cookies()).delete({ name: GUEST_COOKIE, path: GUEST_PATH });
}

export async function getGuestReturns(guest: GuestCredentials): Promise<RmaRow[]> {
  return (
    await gql<{ mycaGuestReturns: RmaRow[] }>(`query ($guest: MycaRmaGuestInput!) { mycaGuestReturns(guest: $guest) { ${ROW} } }`, {
      variables: { guest },
      strict: true,
    })
  ).mycaGuestReturns;
}

export async function getGuestReturn(guest: GuestCredentials, id: number): Promise<RmaDetail> {
  return (
    await gql<{ mycaGuestReturn: RmaDetail }>(`query ($guest: MycaRmaGuestInput!, $id: Int!) { mycaGuestReturn(guest: $guest, id: $id) { ${DETAIL} } }`, {
      variables: { guest, id },
      strict: true,
    })
  ).mycaGuestReturn;
}

export async function getGuestReturnForm(guest: GuestCredentials): Promise<RmaForm> {
  return (
    await gql<{ mycaGuestReturnForm: RmaForm }>(`query ($guest: MycaRmaGuestInput!) { mycaGuestReturnForm(guest: $guest) { ${FORM} } }`, {
      variables: { guest },
      strict: true,
    })
  ).mycaGuestReturnForm;
}

// Boutique partenaire ----------------------------------------------------------------------------------------

export async function getPartnerReturns(args: { filtre?: string; periode?: string; q?: string; demande?: number | null }): Promise<PartnerReturnsPage> {
  return (
    await partnerGql<{ mycaPartnerReturns: PartnerReturnsPage }>(
      `query ($filtre: String, $periode: String, $q: String, $demande: Int) {
        mycaPartnerReturns(filtre: $filtre, periode: $periode, q: $q, demande: $demande) {
          total_count filter period query
          kpis { icon label value detail }
          filters { code icon label count }
          periods { value label }
          rows { ${ROW} }
          selected { ${DETAIL} }
        }
      }`,
      args,
      "/partenaire/retours",
    )
  ).mycaPartnerReturns;
}

export async function getPartnerReturnForm(ref: { order_id: number | null; order_number: string | null }): Promise<RmaForm> {
  return (
    await partnerGql<{ mycaPartnerReturnForm: RmaForm }>(
      `query ($order_id: Int, $order_number: String) { mycaPartnerReturnForm(order_id: $order_id, order_number: $order_number) { ${FORM} } }`,
      ref,
      "/partenaire/retours",
    )
  ).mycaPartnerReturnForm;
}
