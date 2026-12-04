import Link from "@/components/i18n/link";
import {
  categoryHref,
  getMenu,
  getOptionLabels,
  getProducts,
  type Category,
  type SortKey,
} from "@/lib/catalog";
import type { Crumb } from "./breadcrumbs";
import { ListingHeader } from "./listing-header";
import { EmptyState } from "./empty-state";
import { ProductGrid } from "./product-card";
import { ListingLayout } from "./listing-controls";
import { CollectionCards } from "@/components/home/sections";
import { Icon } from "@/components/icon";
import { getI18n } from "@/lib/i18n/server";

export type ListingParams = Record<string, string | string[] | undefined>;

/** Lit les filtres, le tri et la page depuis l'URL (?myca_size=55,56&price=70_80&sort=price_asc&p=2). */
export function parseListingParams(sp: ListingParams) {
  const get = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const filters: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(sp)) {
    if (["sort", "p", "q"].includes(k) || v === undefined) continue;
    filters[k] = String(Array.isArray(v) ? v[0] : v).split(",").filter(Boolean);
  }
  const sort = (get("sort") || "position") as SortKey;
  const page = Math.max(1, parseInt(get("p"), 10) || 1);
  return { filters, sort, page };
}

const stripTags = (html: string | null) => (html ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function CategoryHero({ category, crumbs }: { category: Category; crumbs: Crumb[] }) {
  const title = category.myca_hero_title || category.name;
  const text = category.myca_hero_text || stripTags(category.description) || category.myca_tagline;
  const parent = category.breadcrumbs?.at(-1)?.category_name;
  return (
    <ListingHeader
      crumbs={crumbs}
      overline={category.myca_hero_kicker || parent}
      title={title}
      text={text}
      image={category.image}
    />
  );
}

async function Pagination({ page, total, basePath, params }: { page: number; total: number; basePath: string; params: ListingParams }) {
  if (total <= 1) return null;
  const { d } = await getI18n();
  const href = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && k !== "p") next.set(k, String(v));
    if (p > 1) next.set("p", String(p));
    return next.size ? `${basePath}?${next}` : basePath;
  };
  const box = "inline-flex size-11 items-center justify-center text-sm tabular-nums transition-colors duration-200";
  return (
    <nav aria-label={d.catalog.pagination} className="mt-14 flex items-center justify-center gap-1 border-t border-line pt-8">
      {page > 1 && (
        <Link href={href(page - 1)} aria-label={d.catalog.prevPage} className={`${box} text-fg-secondary hover:text-fg`}>
          <Icon name="chevron-left" size={18} />
        </Link>
      )}
      {Array.from({ length: total }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={`${box} relative text-fg-secondary hover:text-fg aria-[current=page]:font-semibold aria-[current=page]:text-fg aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-1.5 aria-[current=page]:after:h-px aria-[current=page]:after:bg-fg`}
        >
          {p}
        </Link>
      ))}
      {page < total && (
        <Link href={href(page + 1)} aria-label={d.catalog.nextPage} className={`${box} text-fg-secondary hover:text-fg`}>
          <Icon name="chevron-right" size={18} />
        </Link>
      )}
    </nav>
  );
}

export async function CategoryView({ category, searchParams }: { category: Category; searchParams: ListingParams }) {
  const { d } = await getI18n();
  const crumbs: Crumb[] = [
    ...(category.breadcrumbs ?? []).map((b) => ({ label: b.category_name, href: categoryHref(b.category_url_path) })),
    { label: category.name },
  ];
  const children = (category.children ?? []).filter((c) => c.include_in_menu);
  const basePath = categoryHref(category.url_path);

  if (category.display_mode === "PAGE") {
    // Les lignes permanentes (ex. MYCA Signature) rejoignent les capsules via l'attribut myca_in_collections.
    const extra = category.url_path === "collections"
      ? (await getMenu()).filter((c) => c.myca_in_collections && !children.some((k) => k.uid === c.uid))
      : [];
    return (
      <div className="pb-16">
        <CategoryHero category={category} crumbs={crumbs} />
        <div className="container-site section-y-sm">
          <CollectionCards collections={[...children, ...extra]} />
        </div>
      </div>
    );
  }

  const { filters, sort, page } = parseListingParams(searchParams);
  const [listing, collections] = await Promise.all([
    getProducts({ categoryUid: category.uid, filters, sort, page }),
    getOptionLabels("myca_collection"),
  ]);

  return (
    <div className="pb-16">
      <CategoryHero category={category} crumbs={crumbs} />
      <div className="container-site">
        {children.length > 0 && (
          <ul className="myca-scroll-row -mx-4 flex gap-2 overflow-x-auto px-4 pt-6 md:mx-0 md:flex-wrap md:px-0" aria-label={d.catalog.subcategories}>
            {children.map((c) => (
              <li key={c.uid} className="shrink-0">
                <Link
                  href={categoryHref(c.url_path)}
                  className="type-nav inline-flex min-h-11 items-center border border-line px-4 text-fg-secondary transition-colors duration-200 hover:border-fg hover:text-fg"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <ListingLayout aggregations={listing.aggregations} total={listing.total_count}>
          {listing.items.length > 0 ? (
            <ProductGrid products={listing.items} collections={collections} priorityCount={4} withSidebar />
          ) : (
            <EmptyState
              title={d.catalog.noMatch}
              text={d.catalog.noMatchText}
              action={{ href: basePath, label: d.catalog.clearFilters }}
            />
          )}
          <Pagination page={page} total={listing.page_info.total_pages} basePath={basePath} params={searchParams} />
        </ListingLayout>
      </div>
    </div>
  );
}
