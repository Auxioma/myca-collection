import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { categoryHref, getMenu, getOptionLabels, getProducts } from "@/lib/catalog";
import { ProductGrid, ProductGridSkeleton } from "@/components/catalog/product-card";
import { ListingLayout } from "@/components/catalog/listing-controls";
import { ListingHeader } from "@/components/catalog/listing-header";
import { EmptyState } from "@/components/catalog/empty-state";
import { parseListingParams } from "@/components/catalog/category-view";

export const metadata: Metadata = { title: "Recherche", robots: { index: false } };

const CRUMBS = [{ label: "Recherche" }];

async function Results({ searchParams }: PageProps<"/recherche">) {
  const sp = await searchParams;
  const q = String((Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "").trim();
  const { filters, sort, page } = parseListingParams(sp);

  if (!q) {
    return (
      <>
        <ListingHeader crumbs={CRUMBS} overline="Recherche" title="Que cherchez-vous ?" />
        <div className="container-site py-12">
          <p className="type-body text-center text-fg-secondary">Saisissez un mot-clé pour lancer la recherche.</p>
        </div>
      </>
    );
  }

  const [listing, collections] = await Promise.all([
    getProducts({ search: q, filters, sort: sp.sort ? sort : undefined, page }),
    getOptionLabels("myca_collection"),
  ]);
  const filtered = Object.values(filters).some((v) => v.length > 0);

  if (listing.total_count === 0 && !filtered) {
    const menu = await getMenu();
    return (
      <>
        <ListingHeader crumbs={CRUMBS} overline="Recherche" title={<>Résultats pour « {q} »</>} />
        <div className="container-site py-10 md:py-14">
          <EmptyState
            title="Aucun produit ne correspond à votre recherche."
            text="Essayez un autre mot-clé, ou parcourez nos collections."
            action={{ href: "/collections", label: "Voir les collections" }}
          >
            {menu.length > 0 && (
              <ul className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Parcourir le catalogue">
                {menu.filter((c) => c.url_path !== "collections").map((c) => (
                  <li key={c.uid}>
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
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      <ListingHeader
        crumbs={CRUMBS}
        overline="Recherche"
        title={<>Résultats pour « {q} »</>}
      />
      <div className="container-site">
        <ListingLayout aggregations={listing.aggregations} total={listing.total_count}>
          {listing.items.length > 0 ? (
            <ProductGrid products={listing.items} collections={collections} priorityCount={4} withSidebar />
          ) : (
            <EmptyState
              title="Aucun produit ne correspond à ces filtres."
              text="Retirez un ou plusieurs filtres pour élargir la sélection."
              action={{ href: `/recherche?q=${encodeURIComponent(q)}`, label: "Effacer les filtres" }}
            />
          )}
        </ListingLayout>
      </div>
    </>
  );
}

export default function SearchPage(props: PageProps<"/recherche">) {
  return (
    <div className="pb-16">
      <Suspense fallback={<div className="container-site py-10"><ProductGridSkeleton /></div>}>
        <Results {...props} />
      </Suspense>
    </div>
  );
}
