import Link from "next/link";
import {
  categoryHref,
  getMenu,
  getOptionLabels,
  getProducts,
  type Category,
  type SortKey,
} from "@/lib/catalog";
import { Breadcrumbs } from "./breadcrumbs";
import { ProductGrid } from "./product-card";
import { FilterSidebar, ListingControls } from "./listing-controls";
import { CollectionCards } from "@/components/home/sections";
import { Icon } from "@/components/icon";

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

function CategoryHero({ category }: { category: Category }) {
  const title = category.myca_hero_title || category.name;
  const text = category.myca_hero_text || stripTags(category.description) || category.myca_tagline;
  return (
    <section className="relative grid overflow-hidden rounded-xl bg-hero text-white md:grid-cols-[1fr_1.1fr]">
      {category.image && (
        <div className="relative h-40 md:h-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={category.image} alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
          <span className="absolute inset-y-0 -right-8 hidden w-20 skew-x-[-14deg] bg-brand-red md:block" aria-hidden="true" />
        </div>
      )}
      <div className="relative flex flex-col items-center justify-center gap-3 px-6 py-7 text-center md:py-10">
        {category.myca_hero_kicker && (
          <p className="text-xs font-semibold tracking-[0.18em] text-gold-400 uppercase">{category.myca_hero_kicker}</p>
        )}
        <div className="flex" aria-hidden="true">
          <span className="h-1 w-8 bg-flag-blue" />
          <span className="h-1 w-8 bg-white" />
          <span className="h-1 w-8 bg-brand-red" />
        </div>
        <h1 className="text-[32px] leading-10 font-semibold md:text-[42px] md:leading-[1.1]">{title}</h1>
        {text && <p className="max-w-md text-sm leading-6 text-white/85 md:text-[15px]">{text}</p>}
      </div>
    </section>
  );
}

function Pagination({ page, total, basePath, params }: { page: number; total: number; basePath: string; params: ListingParams }) {
  if (total <= 1) return null;
  const href = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && k !== "p") next.set(k, String(v));
    if (p > 1) next.set("p", String(p));
    return next.size ? `${basePath}?${next}` : basePath;
  };
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1.5">
      {page > 1 && (
        <Link href={href(page - 1)} aria-label="Page précédente" className="inline-flex size-10 items-center justify-center rounded-md border border-line hover:border-fg">
          <Icon name="chevron-left" size={18} />
        </Link>
      )}
      {Array.from({ length: total }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className="inline-flex size-10 items-center justify-center rounded-md border border-line text-sm font-semibold hover:border-fg aria-[current=page]:border-fg aria-[current=page]:bg-fg aria-[current=page]:text-white"
        >
          {p}
        </Link>
      ))}
      {page < total && (
        <Link href={href(page + 1)} aria-label="Page suivante" className="inline-flex size-10 items-center justify-center rounded-md border border-line hover:border-fg">
          <Icon name="chevron-right" size={18} />
        </Link>
      )}
    </nav>
  );
}

export async function CategoryView({ category, searchParams }: { category: Category; searchParams: ListingParams }) {
  const crumbs = [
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
      <div className="container-site pb-12">
        <Breadcrumbs items={crumbs} />
        <div className="flex flex-col gap-4">
          <CategoryHero category={category} />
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
    <div className="container-site pb-12">
      <Breadcrumbs items={crumbs} />
      <div className="flex flex-col gap-5">
        <CategoryHero category={category} />

        {children.length > 0 && (
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" aria-label="Sous-catégories">
            {children.map((c) => (
              <li key={c.uid} className="shrink-0">
                <Link href={categoryHref(c.url_path)} className="inline-flex min-h-10 items-center rounded-pill border border-line-strong px-4 text-sm font-medium hover:border-fg">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <FilterSidebar aggregations={listing.aggregations} />
          <div className="min-w-0">
            <ListingControls aggregations={listing.aggregations} total={listing.total_count} />
            {listing.items.length > 0 ? (
              <ProductGrid products={listing.items} collections={collections} priorityCount={4} />
            ) : (
              <div className="rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
                <p className="font-semibold">Aucun produit ne correspond à ces filtres.</p>
                <Link href={basePath} className="mt-2 inline-block text-sm font-semibold text-accent-text underline">
                  Effacer les filtres
                </Link>
              </div>
            )}
            <Pagination page={page} total={listing.page_info.total_pages} basePath={basePath} params={searchParams} />
          </div>
        </div>
      </div>
    </div>
  );
}
