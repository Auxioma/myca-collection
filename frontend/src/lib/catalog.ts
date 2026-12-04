import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { formatPriceIn } from "./i18n/format";
import { DEFAULT_LOCALE, type Locale } from "./i18n/locales";
import { gql } from "./magento";

/* ------------------------------------------------------------------ Types */

export type Money = { value: number; currency: string };

export type ProductCard = {
  uid: string;
  sku: string;
  name: string;
  url_key: string;
  __typename: string;
  small_image: { url: string; label: string | null } | null;
  price_range: {
    minimum_price: { final_price: Money; regular_price: Money };
  };
  stock_status?: string;
  myca_collection?: number | null;
  myca_best_seller?: number | null;
  new_from_date?: string | null;
  new_to_date?: string | null;
  configurable_options?: ConfigurableOption[];
  /** Calculé côté cache (dépend de la date du jour), voir withBadges(). */
  badge?: Badge | null;
};

/** Badge de carte produit : genre (traduit à l'affichage) et, pour une remise, son libellé chiffré (−20 %). */
export type Badge = { kind: "out" | "sale" | "best" | "new"; label?: string; tone: "danger" | "info" | "neutral" };

export type CategoryNode = {
  uid: string;
  name: string;
  url_path: string;
  image: string | null;
  include_in_menu?: number;
  myca_card_label?: string | null;
  myca_tagline?: string | null;
  product_count?: number;
  myca_in_collections?: number | null;
  children?: CategoryNode[];
};

export type Category = CategoryNode & {
  display_mode: "PRODUCTS" | "PAGE" | "PRODUCTS_AND_PAGE" | null;
  description: string | null;
  meta_title: string | null;
  meta_description: string | null;
  myca_hero_kicker: string | null;
  myca_hero_title: string | null;
  myca_hero_text: string | null;
  breadcrumbs: { category_name: string; category_url_path: string }[] | null;
};

export type Aggregation = {
  attribute_code: string;
  label: string;
  options: { label: string; value: string; count: number }[];
};

export type ConfigurableOption = {
  attribute_code: string;
  label: string;
  values: { uid: string; label: string; value_index: number; swatch_data: { value: string } | null }[];
};

export type Product = ProductCard & {
  description: { html: string } | null;
  short_description: { html: string } | null;
  meta_title: string | null;
  meta_description: string | null;
  stock_status: string;
  media_gallery: { url: string; label: string | null; position: number | null; disabled: boolean | null }[];
  categories: { name: string; url_path: string; breadcrumbs: { category_name: string; category_url_path: string }[] | null }[];
  configurable_options?: ConfigurableOption[];
  variants?: {
    product: { sku: string; stock_status: string; small_image: { url: string } | null };
    attributes: { code: string; value_index: number }[];
  }[];
  related_products?: ProductCard[];
  rating_summary: number;
  review_count: number;
  reviews: { items: { summary: string; text: string; nickname: string; created_at: string; average_rating: number }[] };
  custom_attributesV2: {
    items: {
      code: string;
      value?: string;
      selected_options?: { label: string; value: string }[];
    }[];
  } | null;
};

/** Valeur texte d'un attribut produit (libellés joints pour les listes). */
export function attr(p: Product, code: string): string {
  const item = p.custom_attributesV2?.items.find((i) => i.code === code);
  if (!item) return "";
  if (item.selected_options) return item.selected_options.map((o) => o.label).join(", ");
  return (item.value ?? "").trim();
}

/** Valeurs brutes (codes) d'un attribut à choix multiples. */
export function attrValues(p: Product, code: string): string[] {
  const item = p.custom_attributesV2?.items.find((i) => i.code === code);
  if (!item) return [];
  if (item.selected_options) return item.selected_options.map((o) => o.value);
  return (item.value ?? "").split(",").filter(Boolean);
}

/* ---------------------------------------------------------- Fragments */

const PRODUCT_CARD = /* GraphQL */ `
  fragment ProductCard on ProductInterface {
    __typename uid sku name url_key stock_status
    myca_collection myca_best_seller new_from_date new_to_date
    small_image { url label }
    price_range {
      minimum_price {
        final_price { value currency }
        regular_price { value currency }
      }
    }
    ... on ConfigurableProduct {
      configurable_options {
        attribute_code label
        values { uid label value_index swatch_data { value } }
      }
    }
  }
`;

/*
 * Langue : chaque requête part vers la vue de magasin de la langue de la page (gql lit le paramètre racine [lang]).
 * Dans les fonctions "use cache" ci-dessous, cette lecture ajoute la langue à la clé de cache : une entrée par langue.
 */

/* ------------------------------------------------ Libellés d'options */

/** Libellés des options d'attributs (ex. myca_collection 44 → « Grèce – Poseidon »). */
export async function getOptionLabels(attributeCode: string): Promise<Record<string, string>> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const data = await gql<{
    customAttributeMetadataV2: { items: { options: { label: string; value: string }[] }[] };
  }>(
    /* GraphQL */ `
      query ($code: String!) {
        customAttributeMetadataV2(attributes: [{ attribute_code: $code, entity_type: "catalog_product" }]) {
          items { options { label value } }
        }
      }
    `,
    { variables: { code: attributeCode } },
  );
  return Object.fromEntries((data.customAttributeMetadataV2.items[0]?.options ?? []).map((o) => [o.value, o.label]));
}

/** Ajoute le badge à chaque produit ; à appeler dans une fonction "use cache" (lecture de la date). */
export function withBadges<T extends ProductCard>(items: T[]): T[] {
  return items.map((p) => ({ ...p, badge: productBadge(p) }));
}

/** Badge d'une carte produit, mêmes règles que Myca\Core\ViewModel\ProductBadge. */
export function productBadge(p: ProductCard): Badge | null {
  if (p.stock_status === "OUT_OF_STOCK") return { kind: "out", tone: "neutral" };
  const { final_price, regular_price } = p.price_range.minimum_price;
  if (regular_price.value > 0 && final_price.value < regular_price.value) {
    return { kind: "sale", label: `\u2212${Math.round((1 - final_price.value / regular_price.value) * 100)}\u202F%`, tone: "danger" };
  }
  if (p.myca_best_seller) return { kind: "best", tone: "danger" };
  const now = Date.now();
  const from = p.new_from_date ? Date.parse(p.new_from_date) : null;
  const to = p.new_to_date ? Date.parse(p.new_to_date) + 86_400_000 : null;
  if ((from || to) && (!from || from <= now) && (!to || now < to)) return { kind: "new", tone: "info" };
  return null;
}

/* ---------------------------------------------------------- Navigation */

export async function getMenu(): Promise<CategoryNode[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog", "menu");

  const data = await gql<{ categoryList: { children: CategoryNode[] }[] }>(/* GraphQL */ `
    {
      categoryList(filters: {}) {
        children {
          uid name url_path image include_in_menu myca_card_label myca_tagline myca_in_collections
          children { uid name url_path image include_in_menu myca_card_label myca_tagline }
        }
      }
    }
  `);
  return (data.categoryList[0]?.children ?? []).filter((c) => c.include_in_menu);
}

export async function getCategoriesByUrlKeys(urlKeys: string[]): Promise<CategoryNode[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const data = await gql<{ categoryList: CategoryNode[] }>(
    /* GraphQL */ `
      query ($keys: [String]) {
        categoryList(filters: { url_key: { in: $keys } }) {
          uid name url_path image myca_card_label myca_tagline product_count
        }
      }
    `,
    { variables: { keys: urlKeys } },
  );
  // Respecte l'ordre demandé.
  return urlKeys
    .map((key) => data.categoryList.find((c) => c.url_path.split("/").pop() === key))
    .filter((c): c is CategoryNode => Boolean(c));
}

/* -------------------------------------------------------------- Routage */

export type RouteMatch =
  | { type: "CATEGORY"; uid: string }
  | { type: "PRODUCT"; urlKey: string }
  | { type: "CMS_PAGE"; identifier: string }
  | null;

/**
 * Résout une URL du front (polos, collections/france-lys, livraison…). Les catégories et produits
 * Magento portent le suffixe .html : on essaie l'URL telle quelle (pages CMS), puis avec le suffixe.
 */
export async function resolveRoute(url: string): Promise<RouteMatch> {
  "use cache";
  cacheLife("hours");
  cacheTag("routes");

  return (await resolveMagentoUrl(url)) ?? (url.endsWith(".html") ? null : await resolveMagentoUrl(`${url}.html`));
}

async function resolveMagentoUrl(url: string): Promise<RouteMatch> {
  "use cache";
  cacheLife("hours");
  cacheTag("routes");

  const data = await gql<{
    route: {
      __typename: string;
      uid?: string;
      url_key?: string;
      identifier?: string;
      relative_url: string;
    } | null;
  }>(
    /* GraphQL */ `
      query ($url: String!) {
        route(url: $url) {
          __typename
          relative_url
          ... on CategoryInterface { uid }
          ... on ProductInterface { url_key }
          ... on CmsPage { identifier }
        }
      }
    `,
    { variables: { url } },
  );

  const route = data.route;
  if (!route) return null;
  if (route.__typename === "CategoryTree" && route.uid) return { type: "CATEGORY", uid: route.uid };
  if (route.__typename === "CmsPage" && route.identifier) return { type: "CMS_PAGE", identifier: route.identifier };
  if (route.url_key) return { type: "PRODUCT", urlKey: route.url_key };
  return null;
}

/* ----------------------------------------------------------- Catégorie */

export async function getCategory(uid: string): Promise<Category | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog", `category-${uid}`);

  const data = await gql<{ categoryList: Category[] }>(
    /* GraphQL */ `
      query ($uid: String!) {
        categoryList(filters: { category_uid: { eq: $uid } }) {
          uid name url_path image description meta_title meta_description display_mode
          myca_hero_kicker myca_hero_title myca_hero_text myca_tagline myca_card_label
          breadcrumbs { category_name category_url_path }
          children { uid name url_path image include_in_menu myca_card_label myca_tagline }
        }
      }
    `,
    { variables: { uid } },
  );
  return data.categoryList[0] ?? null;
}

export type SortKey = "position" | "price_asc" | "price_desc" | "name" | "new";

const SORTS: Record<SortKey, string> = {
  position: "{ position: ASC }",
  price_asc: "{ price: ASC }",
  price_desc: "{ price: DESC }",
  name: "{ name: ASC }",
  new: "{ position: ASC }",
};

export type ProductListing = {
  total_count: number;
  items: ProductCard[];
  aggregations: Aggregation[];
  page_info: { current_page: number; total_pages: number };
};

/** Produits d'une catégorie ou d'une recherche, avec filtres (attribut → valeurs). */
export async function getProducts(params: {
  categoryUid?: string;
  search?: string;
  filters?: Record<string, string[]>;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}): Promise<ProductListing> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const filter: Record<string, unknown> = {};
  if (params.categoryUid) filter.category_uid = { eq: params.categoryUid };
  for (const [code, values] of Object.entries(params.filters ?? {})) {
    if (!values.length) continue;
    if (code === "price") {
      const [from, to] = values[0].split("_");
      filter.price = { ...(from ? { from } : {}), ...(to ? { to } : {}) };
    } else {
      filter[code] = { in: values };
    }
  }

  const sort = SORTS[params.sort ?? "position"] ?? SORTS.position;
  const useSearch = params.search !== undefined;

  const data = await gql<{ products: ProductListing }>(
    /* GraphQL */ `
      ${PRODUCT_CARD}
      query ($filter: ProductAttributeFilterInput${useSearch ? ", $search: String" : ""}, $page: Int, $size: Int) {
        products(
          filter: $filter
          ${useSearch ? "search: $search" : ""}
          ${useSearch && !params.sort ? "" : `sort: ${sort}`}
          currentPage: $page
          pageSize: $size
        ) {
          total_count
          page_info { current_page total_pages }
          items { ...ProductCard }
          aggregations(filter: { category: { includeDirectChildrenOnly: true } }) {
            attribute_code label
            options { label value count }
          }
        }
      }
    `,
    {
      variables: {
        filter,
        ...(useSearch ? { search: params.search } : {}),
        page: params.page ?? 1,
        size: params.pageSize ?? 24,
      },
    },
  );
  return { ...data.products, items: withBadges(data.products.items) };
}

/* --------------------------------------------------------------- Produit */

export async function getProduct(urlKey: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", `product-${urlKey}`);

  const data = await gql<{ products: { items: Product[] } }>(
    /* GraphQL */ `
      ${PRODUCT_CARD}
      query ($key: String!) {
        products(filter: { url_key: { eq: $key } }) {
          items {
            ...ProductCard
            stock_status meta_title meta_description
            description { html }
            short_description { html }
            media_gallery { url label position disabled }
            categories { name url_path breadcrumbs { category_name category_url_path } }
            related_products { ...ProductCard }
            rating_summary review_count
            reviews(pageSize: 10) { items { summary text nickname created_at average_rating } }
            custom_attributesV2 {
              items {
                code
                ... on AttributeValue { value }
                ... on AttributeSelectedOptions { selected_options { label value } }
              }
            }
            ... on ConfigurableProduct {
              configurable_options {
                attribute_code label
                values { uid label value_index swatch_data { value } }
              }
              variants {
                product { sku stock_status small_image { url } }
                attributes { code value_index }
              }
            }
          }
        }
      }
    `,
    { variables: { key: urlKey } },
  );
  const product = data.products.items[0];
  if (!product) return null;
  return { ...product, related_products: withBadges(product.related_products ?? []) };
}

/** Sélection de l'accueil (best-sellers ou nouveautés), dans l'ordre renvoyé par Magento. */
export async function getSelection(type: "BEST_SELLERS" | "NEW", pageSize = 4): Promise<ProductCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const { mycaProductSelection: skus } = await gql<{ mycaProductSelection: string[] }>(
    `query ($type: MycaProductSelectionType!, $size: Int) { mycaProductSelection(type: $type, pageSize: $size) }`,
    { variables: { type, size: pageSize } },
  );
  if (!skus?.length) return [];

  const data = await gql<{ products: { items: ProductCard[] } }>(
    /* GraphQL */ `
      ${PRODUCT_CARD}
      query ($skus: [String]) {
        products(filter: { sku: { in: $skus } }, pageSize: 24) { items { ...ProductCard } }
      }
    `,
    { variables: { skus } },
  );
  return withBadges(
    skus
      .map((sku) => data.products.items.find((p) => p.sku === sku))
      .filter((p): p is ProductCard => Boolean(p)),
  );
}

/* --------------------------------------------------------------- CMS */

export type CmsPage = {
  identifier: string;
  title: string;
  content_heading: string | null;
  content: string;
  meta_title: string | null;
  meta_description: string | null;
};

export async function getCmsPage(identifier: string): Promise<CmsPage | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", `cms-${identifier}`);

  const data = await gql<{ cmsPage: CmsPage | null }>(
    /* GraphQL */ `
      query ($id: String!) {
        cmsPage(identifier: $id) {
          identifier title content_heading content meta_title meta_description
        }
      }
    `,
    { variables: { id: identifier } },
  );
  return data.cmsPage;
}

/* --------------------------------------------------------- Formatage */

/** Prix au format de la langue (français par défaut ; dans un Server Component, préférer getI18n().price). */
export function formatPrice(money: Money, lang: Locale = DEFAULT_LOCALE): string {
  return formatPriceIn(money, lang);
}

/**
 * URL front d'une catégorie ou d'un produit : chemin Magento sans le suffixe .html
 * (l'ancienne forme en .html redirige en 301, voir next.config.ts).
 */
export const categoryHref = (urlPath: string) => `/${urlPath}`;
export const productHref = (urlKey: string) => `/${urlKey}`;
