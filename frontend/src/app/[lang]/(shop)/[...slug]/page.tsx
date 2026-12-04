import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCategory, getCmsPage, getProduct, resolveRoute, type Category } from "@/lib/catalog";
import { isCmsTemplateError } from "@/lib/cms-html";
import { pageTitle, plainExcerpt } from "@/lib/site";
import { alternatesFor, getDictionary, getLang, ogDefaults } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n/locales";
import { CategoryView } from "@/components/catalog/category-view";
import { ProductGridSkeleton } from "@/components/catalog/product-card";
import { ProductView } from "@/components/product/product-view";
import { CmsView } from "@/components/cms/cms-view";

/*
 * Toutes les URL du catalogue passent ici (polos, collections/france-lys, tee-shirt-poseidon-demo,
 * livraison…) : la résolution se fait avec la requête GraphQL route(url), comme le routeur Magento.
 */

type Props = PageProps<"/[lang]/[...slug]">;

const toUrl = (slug: string[]) => slug.map(decodeURIComponent).join("/");

/** Route et contenu de l'URL (requêtes en cache, partagées par les métadonnées et la page) ; null si introuvable. */
async function load(slug: string[]) {
  const match = await resolveRoute(toUrl(slug));
  if (!match) return null;
  if (match.type === "CATEGORY") {
    const category = await getCategory(match.uid);
    return category ? ({ type: "CATEGORY", category } as const) : null;
  }
  if (match.type === "PRODUCT") {
    const product = await getProduct(match.urlKey);
    return product ? ({ type: "PRODUCT", product } as const) : null;
  }
  const page = await getCmsPage(match.identifier);
  return page ? ({ type: "CMS_PAGE", page } as const) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang();
  const entry = await load(slug);
  if (!entry) return { title: (await getDictionary(lang)).meta.notFoundTitle, robots: { index: false } };
  const OG = ogDefaults(lang);

  if (entry.type === "CATEGORY") {
    const c = entry.category;
    const title = pageTitle(c.meta_title) ?? c.name;
    const description =
      c.meta_description || c.myca_hero_text || plainExcerpt(c.description) || c.myca_tagline || undefined;
    return {
      title,
      description,
      alternates: alternatesFor(lang, `/${c.url_path}`),
      openGraph: { ...OG, title, description, url: localePath(lang, `/${c.url_path}`), ...(c.image ? { images: [c.image] } : {}) },
    };
  }
  if (entry.type === "PRODUCT") {
    const p = entry.product;
    const title = pageTitle(p.meta_title) ?? p.name;
    const description =
      p.meta_description || plainExcerpt(p.short_description?.html) || plainExcerpt(p.description?.html);
    return {
      title,
      description,
      alternates: alternatesFor(lang, `/${p.url_key}`),
      openGraph: {
        ...OG,
        title,
        description,
        url: localePath(lang, `/${p.url_key}`),
        ...(p.small_image?.url ? { images: [{ url: p.small_image.url, alt: p.small_image.label ?? p.name }] } : {}),
      },
    };
  }
  const page = entry.page;
  const title = pageTitle(page.meta_title) ?? page.title;
  const description = page.meta_description ?? undefined;
  return {
    title,
    description,
    alternates: alternatesFor(lang, `/${page.identifier}`),
    openGraph: { ...OG, title, description, url: localePath(lang, `/${page.identifier}`) },
    // Contenu remplacé par une erreur Magento : page de repli, à ne pas indexer tant que le contenu n'est pas corrigé.
    ...(isCmsTemplateError(page.content) ? { robots: { index: false } } : {}),
  };
}

async function CategoryWithFilters({ category, searchParams }: { category: Category; searchParams: Props["searchParams"] }) {
  return <CategoryView category={category} searchParams={await searchParams} />;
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

/**
 * Page rendue à chaque requête, sans coque statique (comme /passeport/[code]) : la route est résolue avant tout envoi
 * pour qu'une URL inconnue réponde un vrai 404 et non une page « introuvable » en 200. Les requêtes Magento restent en
 * cache ("use cache") ; seuls les filtres d'une catégorie (searchParams) sont lus dans la frontière Suspense.
 */
export const instant = false;

export default async function CatchAllPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const entry = await load(slug);
  if (!entry) notFound();

  if (entry.type === "CATEGORY") {
    return (
      <Suspense fallback={<PageSkeleton />}>
        <CategoryWithFilters category={entry.category} searchParams={searchParams} />
      </Suspense>
    );
  }
  if (entry.type === "PRODUCT") return <ProductView product={entry.product} />;
  return <CmsView page={entry.page} />;
}
