import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getWishlist } from "@/lib/account";
import { removeWishlistItem } from "@/app/actions/account";
import { formatPrice, productHref } from "@/lib/catalog";
import { AccountBanner, AccountSkeleton, EmptyState } from "@/components/account/account-ui";
import { Icon } from "@/components/icon";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false } };

async function Wishlist() {
  const wishlist = await getWishlist();
  const items = wishlist?.items_v2.items ?? [];
  if (!wishlist || !items.length) {
    return <EmptyState icon="heart" title="Votre liste de favoris est vide." text="Ajoutez des articles avec le cœur des fiches produits." cta={["Découvrir les collections", "/collections"]} />;
  }
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {items.map(({ id, product }) => (
        <li key={id} className="flex flex-col rounded-lg border border-line bg-white p-3 shadow-card">
          <Link href={productHref(product.url_key)} className="flex flex-1 flex-col gap-1.5">
            {product.small_image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.small_image.url} alt="" className="aspect-square w-full rounded-md bg-surface-subtle object-contain" loading="lazy" />
            )}
            <span className="text-sm font-semibold">{product.name}</span>
            <span className="text-sm font-bold">{formatPrice(product.price_range.minimum_price.final_price)}</span>
          </Link>
          <div className="mt-2 flex gap-2">
            <Link href={productHref(product.url_key)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-accent px-3 text-sm font-semibold text-on-accent hover:brightness-90">
              Choisir
            </Link>
            <form action={removeWishlistItem}>
              <input type="hidden" name="wishlist_id" value={wishlist.id} />
              <input type="hidden" name="item_id" value={id} />
              <button type="submit" aria-label={`Retirer ${product.name} des favoris`} className="inline-flex size-11 items-center justify-center rounded-md border border-line-strong text-fg-secondary hover:border-danger hover:text-danger">
                <Icon name="trash" size={18} />
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function WishlistPage() {
  return (
    <>
      <AccountBanner title="Mes favoris" subtitle="Les articles que vous avez mis de côté." />
      <Suspense fallback={<AccountSkeleton />}>
        <Wishlist />
      </Suspense>
    </>
  );
}
