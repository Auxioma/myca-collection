import "server-only";
import { cacheLife } from "next/cache";
import { customerGql, getToken } from "./auth";
import { gql } from "./magento";
import type { Money } from "./catalog";

/**
 * Données de l'espace client natif Magento (customer, orders, wishlists, reviews), lues avec le jeton du client.
 * Rien n'est mis en cache côté serveur : ces données sont personnelles et changent à chaque action.
 */

export type Address = {
  id: number;
  firstname: string;
  lastname: string;
  company: string | null;
  street: string[];
  city: string;
  postcode: string;
  country_code: string;
  telephone: string | null;
  default_shipping: boolean;
  default_billing: boolean;
};

export type OrderSummary = {
  number: string;
  order_date: string;
  status: string;
  total: { grand_total: Money };
  items: { product_name: string; quantity_ordered: number }[];
};

export type Order = Omit<OrderSummary, "items" | "total"> & {
  shipping_method: string | null;
  payment_methods: { name: string }[];
  items: {
    product_name: string;
    product_sku: string;
    product_url_key: string | null;
    quantity_ordered: number;
    product_sale_price: Money;
    selected_options: { label: string; value: string }[];
  }[];
  total: {
    subtotal: Money;
    total_shipping: Money;
    total_tax: Money;
    discounts: { label: string; amount: Money }[];
    grand_total: Money;
  };
  shipping_address: Omit<Address, "id" | "default_shipping" | "default_billing"> | null;
  billing_address: Omit<Address, "id" | "default_shipping" | "default_billing"> | null;
  shipments: { tracking: { number: string; carrier: string; title: string }[] }[];
};

export type WishlistItem = {
  id: string;
  product: {
    uid: string;
    name: string;
    sku: string;
    url_key: string;
    small_image: { url: string } | null;
    price_range: { minimum_price: { final_price: Money } };
    __typename: string;
  };
};

export type Review = {
  summary: string;
  text: string;
  created_at: string;
  average_rating: number;
  product: { name: string; url_key: string };
};

export type Profile = {
  firstname: string;
  lastname: string;
  email: string;
  is_subscribed: boolean;
};

const ADDRESS = `id firstname lastname company street city postcode country_code telephone default_shipping default_billing`;
const ORDER_ADDRESS = `firstname lastname company street city postcode country_code telephone`;
const ORDER_SUMMARY = `number order_date: created_at status total { grand_total { value currency } } items { product_name quantity_ordered }`;
const WISHLIST_ITEM = `id product { __typename uid name sku url_key small_image { url } price_range { minimum_price { final_price { value currency } } } }`;
const SORT_DESC = `sort: { sort_field: CREATED_AT, sort_direction: DESC }`;

export async function getProfile(): Promise<Profile> {
  const data = await customerGql<{ customer: Profile }>(`{ customer { firstname lastname email is_subscribed } }`);
  return data.customer;
}

/** Tableau de bord : profil, commandes récentes, favoris, nombre d'avis. */
export async function getDashboard() {
  const data = await customerGql<{
    customer: Profile & {
      orders: { total_count: number; items: OrderSummary[] };
      wishlists: { items_count: number; items_v2: { items: WishlistItem[] } }[];
      reviews: { items: unknown[] };
    };
  }>(`{
    customer {
      firstname lastname email is_subscribed
      orders(pageSize: 50, ${SORT_DESC}) { total_count items { ${ORDER_SUMMARY} } }
      wishlists { items_count items_v2(pageSize: 4) { items { ${WISHLIST_ITEM} } } }
      reviews(pageSize: 50) { items { summary } }
    }
  }`);
  return data.customer;
}

export async function getOrders(page = 1, pageSize = 10) {
  const data = await customerGql<{
    customer: { orders: { total_count: number; page_info: { total_pages: number }; items: OrderSummary[] } };
  }>(
    `query ($page: Int!, $size: Int!) {
      customer { orders(currentPage: $page, pageSize: $size, ${SORT_DESC}) { total_count page_info { total_pages } items { ${ORDER_SUMMARY} } } }
    }`,
    { page, size: pageSize },
  );
  return data.customer.orders;
}

export async function getOrder(number: string): Promise<Order | null> {
  const data = await customerGql<{ customer: { orders: { items: Order[] } } }>(
    `query ($number: String!) {
      customer {
        orders(filter: { number: { eq: $number } }) {
          items {
            number order_date: created_at status shipping_method payment_methods { name }
            items {
              product_name product_sku product_url_key quantity_ordered
              product_sale_price { value currency } selected_options { label value }
            }
            total {
              subtotal { value currency } total_shipping { value currency } total_tax { value currency }
              discounts { label amount { value currency } } grand_total { value currency }
            }
            shipping_address { ${ORDER_ADDRESS} }
            billing_address { ${ORDER_ADDRESS} }
            shipments { tracking { number carrier title } }
          }
        }
      }
    }`,
    { number },
  );
  return data.customer.orders.items[0] ?? null;
}

export async function getAddresses(): Promise<Address[]> {
  const data = await customerGql<{ customer: { addresses: Address[] } }>(`{ customer { addresses { ${ADDRESS} } } }`);
  return data.customer.addresses;
}

export async function getWishlist() {
  const data = await customerGql<{
    customer: { wishlists: { id: string; items_count: number; items_v2: { items: WishlistItem[] } }[] };
  }>(`{ customer { wishlists { id items_count items_v2(pageSize: 100) { items { ${WISHLIST_ITEM} } } } } }`);
  return data.customer.wishlists[0] ?? null;
}

export async function getReviews(): Promise<Review[]> {
  const data = await customerGql<{ customer: { reviews: { items: Review[] } } }>(
    `{ customer { reviews(pageSize: 50) { items { summary text created_at average_rating product { name url_key } } } } }`,
  );
  return data.customer.reviews.items;
}

export type Country = { id: string; name: string };

/** Pays autorisés par la boutique, France en tête. */
export async function getCountries(): Promise<Country[]> {
  "use cache";
  cacheLife("days");
  const data = await gql<{ countries: { id: string; full_name_locale: string }[] }>(`{ countries { id full_name_locale } }`);
  const list = data.countries
    .map((c) => ({ id: c.id, name: c.full_name_locale }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const fr = list.findIndex((c) => c.id === "FR");
  if (fr > 0) list.unshift(...list.splice(fr, 1));
  return list;
}

/** Libellé et teinte d'un statut de commande (libellés Magento traduits). */
export function orderStatusTone(status: string): "success" | "warning" | "danger" | "info" | "neutral" {
  const s = status.toLowerCase();
  if (/(complète|complete|livr)/.test(s)) return "success";
  if (/(annul|cancel|rembours|refund|clos|closed)/.test(s)) return "neutral";
  if (/(attente|pending|suspend|hold|paiement)/.test(s)) return "warning";
  if (/(expédi|shipped|traitement|processing)/.test(s)) return "info";
  return "neutral";
}

/**
 * Date de commande : on lit created_at (UTC, « 2026-11-25 17:25:04 ») car order_date de Magento est faussé
 * par la locale fr (jour/mois mal relus). Affichée en heure de Paris : « 25 novembre 2026 ».
 */
export function formatOrderDate(value: string) {
  const d = new Date(/^\d{4}-\d{2}-\d{2} /.test(value) ? `${value.replace(" ", "T")}Z` : value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
}

export type AccountOrderStep = { code: string; label: string; date: string | null; state: "done" | "todo" };
export type AccountOrder = {
  number: string;
  date: string;
  grand_total: string;
  status: { label: string; tone: "success" | "warning" | "info" | "neutral" | "danger" };
  product_name: string | null;
  items_label: string;
  image_url: string | null;
  can_track: boolean;
  steps: AccountOrderStep[];
};
export type AccountOverview = {
  group_label: string;
  orders_count: number;
  orders_in_progress: number;
  last_order: AccountOrder | null;
  recent_orders: AccountOrder[];
};

const ACCOUNT_ORDER = `number date grand_total status { label tone } product_name items_label image_url can_track steps { code label date state }`;

/**
 * Tableau de bord (Myca_Core, mycaAccountOverview) : statut (groupe client), dernière commande avec ses étapes
 * de suivi et commandes des 30 derniers jours, calculés par les ViewModels de la page Hyvä.
 */
export async function getAccountOverview(): Promise<AccountOverview> {
  const data = await customerGql<{ mycaAccountOverview: AccountOverview }>(`{
    mycaAccountOverview {
      group_label orders_count orders_in_progress
      last_order { ${ACCOUNT_ORDER} }
      recent_orders(days: 30, limit: 5) { ${ACCOUNT_ORDER} }
    }
  }`);
  return data.mycaAccountOverview;
}

/**
 * Nom et statut du client pour l'en-tête de l'espace client. Requête légère, sans redirection :
 * jeton absent ou expiré → null (la page elle-même renvoie vers la connexion).
 */
export async function getAccountIdentity(): Promise<{ name: string; group_label: string } | null> {
  const token = await getToken();
  if (!token) return null;
  try {
    const data = await gql<{ mycaAccountOverview: { customer_name: string; group_label: string } }>(
      `{ mycaAccountOverview { customer_name group_label } }`,
      { token, strict: true },
    );
    return { name: data.mycaAccountOverview.customer_name, group_label: data.mycaAccountOverview.group_label };
  } catch {
    return null;
  }
}

/** Date ISO (UTC) → « 25 nov. 2026 » (medium) ou « 25/11/2026 » (short), fuseau du site. */
export function formatIsoDate(value: string, style: "medium" | "short" = "short") {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return style === "short"
    ? d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Paris" })
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });
}
