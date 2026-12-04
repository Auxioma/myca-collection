import type { CmsPage } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";

/**
 * Page CMS Magento (contenu Page Builder) rendue telle quelle.
 * Étape 3 : les pages de service seront refaites en composants natifs ; d'ici là, rendu brut lisible.
 */
export function CmsView({ page }: { page: CmsPage }) {
  return (
    <div className="container-site pb-14">
      <Breadcrumbs items={[{ label: page.title }]} />
      {page.content_heading && <h1 className="mb-4 text-[32px] leading-10 font-semibold">{page.content_heading}</h1>}
      <div className="cms-content prose-myca max-w-none" dangerouslySetInnerHTML={{ __html: page.content }} />
    </div>
  );
}
