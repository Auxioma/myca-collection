import { NextResponse, type NextRequest } from "next/server";
import { gql } from "@/lib/magento";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";

type Suggestion = {
  products: { name: string; url_key: string; image: string | null; price: number }[];
  categories: { name: string; url_path: string }[];
  total: number;
};

/**
 * Autocomplétion de la recherche : 5 produits et les catégories dont le nom correspond.
 * Hors des pages (pas de proxy ni de paramètre racine) : la langue arrive en paramètre (?lang=en).
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const langParam = request.nextUrl.searchParams.get("lang");
  const lang = isLocale(langParam) ? langParam : DEFAULT_LOCALE;
  if (q.length < 2) {
    return NextResponse.json({ products: [], categories: [], total: 0 } satisfies Suggestion);
  }

  const data = await gql<{
    products: {
      total_count: number;
      items: {
        name: string;
        url_key: string;
        small_image: { url: string } | null;
        price_range: { minimum_price: { final_price: { value: number } } };
      }[];
    };
    categoryList: { name: string; url_path: string }[];
  }>(
    /* GraphQL */ `
      query ($q: String!) {
        products(search: $q, pageSize: 5) {
          total_count
          items {
            name url_key
            small_image { url }
            price_range { minimum_price { final_price { value } } }
          }
        }
        categoryList(filters: { name: { match: $q } }) { name url_path }
      }
    `,
    { variables: { q }, lang },
  );

  return NextResponse.json({
    total: data.products.total_count,
    products: data.products.items.map((p) => ({
      name: p.name,
      url_key: p.url_key,
      image: p.small_image?.url ?? null,
      price: p.price_range.minimum_price.final_price.value,
    })),
    categories: data.categoryList.slice(0, 4),
  } satisfies Suggestion);
}
