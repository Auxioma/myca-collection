import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getOptionLabels, getProducts } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { ProductGrid, ProductGridSkeleton } from "@/components/catalog/product-card";
import { FilterSidebar, ListingControls } from "@/components/catalog/listing-controls";
import { parseListingParams } from "@/components/catalog/category-view";

export const metadata: Metadata = { title: "Recherche", robots: { index: false } };

async function Results({ searchParams }: PageProps<"/recherche">) {
  const sp = await searchParams;
  const q = String((Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "").trim();
  const { filters, sort, page } = parseListingParams(sp);

  if (!q) {
    return <p className="py-10 text-center text-fg-secondary">Saisissez un mot-clé pour lancer la recherche.</p>;
  }

  const [listing, collections] = await Promise.all([
    getProducts({ search: q, filters, sort: sp.sort ? sort : undefined, page }),
    getOptionLabels("myca_collection"),
  ]);

  return (
    <>
      <h1 className="mb-5 text-[28px] leading-9 font-semibold md:text-[34px]">
        Résultats pour « {q} »
      </h1>
      {listing.total_count === 0 ? (
        <div className="rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
          <p className="font-semibold">Aucun produit ne correspond à votre recherche.</p>
          <p className="mt-1 text-sm text-fg-secondary">Essayez un autre mot-clé, ou parcourez nos collections.</p>
          <Link href="/collections" className="mt-3 inline-block text-sm font-semibold text-accent-text underline">
            Voir les collections
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <FilterSidebar aggregations={listing.aggregations} />
          <div className="min-w-0">
            <ListingControls aggregations={listing.aggregations} total={listing.total_count} />
            <ProductGrid products={listing.items} collections={collections} priorityCount={4} />
          </div>
        </div>
      )}
    </>
  );
}

export default function SearchPage(props: PageProps<"/recherche">) {
  return (
    <div className="container-site pb-14">
      <Breadcrumbs items={[{ label: "Recherche" }]} />
      <Suspense fallback={<ProductGridSkeleton />}>
        <Results {...props} />
      </Suspense>
    </div>
  );
}
