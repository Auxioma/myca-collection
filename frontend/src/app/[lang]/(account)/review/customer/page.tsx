import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getReviews } from "@/lib/account";
import { productHref } from "@/lib/catalog";
import { AccountBanner, AccountSkeleton, EmptyState } from "@/components/account/account-ui";
import { Icon } from "@/components/icon";

export const metadata: Metadata = { title: "Mes avis & notes", robots: { index: false } };

async function Reviews() {
  const reviews = await getReviews();
  if (!reviews.length) {
    return <EmptyState icon="star" title="Vous n’avez pas encore déposé d’avis." text="Donnez votre avis depuis la fiche d’un produit acheté." />;
  }
  return (
    <ul className="flex flex-col gap-3">
      {reviews.map((r) => {
        const stars = Math.round(r.average_rating / 20);
        return (
          <li key={`${r.product.url_key}-${r.created_at}`} className="rounded-lg border border-line bg-white p-4 shadow-card">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link href={productHref(r.product.url_key)} className="font-semibold hover:underline">{r.product.name}</Link>
              <span className="flex text-gold-500" role="img" aria-label={`${stars} sur 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Icon key={i} name="star" size={16} className={i < stars ? "fill-current" : "text-gray-300"} />
                ))}
              </span>
              <span className="ms-auto text-xs text-fg-muted">{new Date(r.created_at.replace(" ", "T")).toLocaleDateString("fr-FR")}</span>
            </div>
            <p className="mt-2 text-sm font-semibold">{r.summary}</p>
            <p className="mt-1 text-sm text-fg-secondary">{r.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

export default function ReviewsPage() {
  return (
    <>
      <AccountBanner title="Mes avis & notes" subtitle="Les avis que vous avez déposés sur nos produits." />
      <Suspense fallback={<AccountSkeleton />}>
        <Reviews />
      </Suspense>
    </>
  );
}
