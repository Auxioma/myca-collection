import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCategory, getCmsPage, getProduct, resolveRoute } from "@/lib/catalog";
import { CategoryView } from "@/components/catalog/category-view";
import { ProductGridSkeleton } from "@/components/catalog/product-card";
import { ProductView } from "@/components/product/product-view";
import { CmsView } from "@/components/cms/cms-view";

/*
 * Toutes les URL du catalogue passent ici (polos, collections/france-lys, tee-shirt-poseidon-demo,
 * livraison…) : la résolution se fait avec la requête GraphQL route(url), comme le routeur Magento.
 */

type Props = PageProps<"/[...slug]">;

const toUrl = (slug: string[]) => slug.map(decodeURIComponent).join("/");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const match = await resolveRoute(toUrl(slug));
  if (!match) return { title: "Page introuvable" };

  if (match.type === "CATEGORY") {
    const c = await getCategory(match.uid);
    return { title: c?.meta_title || c?.name, description: c?.meta_description ?? undefined };
  }
  if (match.type === "PRODUCT") {
    const p = await getProduct(match.urlKey);
    return {
      title: p?.meta_title || p?.name,
      description: p?.meta_description ?? undefined,
      openGraph: p?.small_image?.url ? { images: [p.small_image.url] } : undefined,
    };
  }
  const page = await getCmsPage(match.identifier);
  return { title: page?.meta_title || page?.title, description: page?.meta_description ?? undefined };
}

async function Resolved({ params, searchParams }: Props) {
  const { slug } = await params;
  const match = await resolveRoute(toUrl(slug));
  if (!match) notFound();

  if (match.type === "CATEGORY") {
    const category = await getCategory(match.uid);
    if (!category) notFound();
    return <CategoryView category={category} searchParams={await searchParams} />;
  }
  if (match.type === "PRODUCT") {
    const product = await getProduct(match.urlKey);
    if (!product) notFound();
    return <ProductView product={product} />;
  }
  const page = await getCmsPage(match.identifier);
  if (!page) notFound();
  return <CmsView page={page} />;
}

function PageSkeleton() {
  return (
    <div aria-busy="true">
      <div className="h-48 animate-pulse border-b border-line bg-surface-subtle md:h-72" />
      <div className="container-site py-10">
        <ProductGridSkeleton />
      </div>
    </div>
  );
}

export default function CatchAllPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Resolved {...props} />
    </Suspense>
  );
}
