import Link from "@/components/i18n/link";
import { categoryHref, type CategoryNode } from "@/lib/catalog";
import { Icon } from "@/components/icon";
import { getI18n } from "@/lib/i18n/server";

/** Titre de section éditorial : surtitre, titre Fraunces, accroche, lien souligné à droite. */
export function SectionHeading({
  title,
  overline,
  subtitle,
  link,
  id,
  bare = false,
}: {
  title: string;
  overline?: string;
  subtitle?: string;
  link?: [string, string];
  id?: string;
  /** Sans marge basse (quand le parent gère l'espacement, ex. carrousel). */
  bare?: boolean;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-3 ${bare ? "min-w-0 flex-1" : "section-head"}`}>
      <div className="max-w-2xl">
        {overline && <p className="type-overline mb-3 text-accent-text">{overline}</p>}
        <h2 id={id} className="type-display-l">
          {title}
        </h2>
        {subtitle && <p className="type-body mt-3 text-fg-secondary">{subtitle}</p>}
      </div>
      {link && (
        <Link href={link[1]} className="btn-link text-fg">
          <span>{link[0]}</span>
          <Icon name="arrow-right" size={14} />
        </Link>
      )}
    </div>
  );
}


/*
 * Mosaïque (≥ 1024 px) : 1re catégorie en grand à gauche, deux tuiles carrées, puis une tuile large.
 * En 768–1023 px : grille 2 × 2. En mobile : rangée défilante avec aperçu de la tuile suivante.
 */
const MOSAIC = [
  "lg:col-span-2 lg:row-span-2",
  "lg:col-span-1 lg:row-span-1",
  "lg:col-span-1 lg:row-span-1",
  "lg:col-span-2 lg:row-span-1",
];

/**
 * Tuiles « Acheter par catégorie » : visuels produits Magento (packshots sur fond blanc, petite définition)
 * posés sur un fond neutre (fusion « multiply » qui efface le blanc), titre et « Découvrir » en surimpression.
 */
export async function CategoryMosaic({ categories }: { categories: CategoryNode[] }) {
  const { d, tn } = await getI18n();
  return (
    <ul className="myca-scroll-row -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4 lg:grid-rows-[repeat(2,minmax(0,300px))] xl:grid-rows-[repeat(2,minmax(0,330px))]">
      {categories.map((c, i) => (
        <li key={c.uid} className={`w-[72%] shrink-0 snap-start sm:w-[46%] md:w-auto ${MOSAIC[i] ?? ""}`}>
          <Link
            href={categoryHref(c.url_path)}
            className="group relative flex aspect-[4/5] h-full w-full flex-col overflow-hidden bg-gray-100 md:aspect-[5/4] lg:aspect-auto"
          >
            <span className="absolute inset-0 flex items-center justify-center px-8 pt-6 pb-24 lg:pb-20">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={c.image}
                  alt=""
                  loading="lazy"
                  className={`media-zoom max-h-full w-auto max-w-full object-contain mix-blend-multiply ${
                    i === 0 ? "lg:max-h-[78%]" : "lg:max-h-[92%]"
                  }`}
                />
              ) : (
                <span className="font-logo text-7xl text-navy-900/10" aria-hidden="true">M</span>
              )}
            </span>
            <span className={`relative mt-auto flex flex-col items-start gap-2 p-5 md:p-6 ${i === 0 || i === 3 ? "lg:flex-row lg:items-end lg:justify-between lg:gap-3" : ""}`}>
              <span className="flex flex-col gap-1">
                <span className="type-display-m text-fg [overflow-wrap:normal] [hyphens:none] whitespace-nowrap">{c.name}</span>
                {c.product_count !== undefined && <span className="type-small text-fg-muted">{tn(d.home.models, c.product_count)}</span>}
              </span>
              <span className={`btn-link -mb-2 shrink-0 text-fg ${i === 0 || i === 3 ? "lg:mb-0" : ""}`}>
                <span>{d.common.discover}</span>
                <Icon name="arrow-right" size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Cartes éditoriales des collections : photo portrait (4/5), « Capsule », nom en Fraunces, accroche, lien. */
export async function CollectionCards({ collections }: { collections: CategoryNode[] }) {
  const { d } = await getI18n();
  return (
    <ul className="myca-scroll-row -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0 xl:gap-8">
      {collections.map((c) => (
        <li key={c.uid} className="w-[80%] shrink-0 snap-start sm:w-[48%] md:w-auto">
          <Link href={categoryHref(c.url_path)} className="group flex h-full flex-col gap-5">
            <span className="media-frame block aspect-portrait bg-gray-100">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt="" loading="lazy" className="media-cover media-zoom object-[45%_30%]" />
              ) : (
                <span className="flex size-full items-center justify-center bg-navy-900 font-logo text-6xl text-white/15" aria-hidden="true">
                  M
                </span>
              )}
            </span>
            <span className="flex flex-col gap-2">
              {c.myca_card_label && <span className="type-overline text-accent-text">{c.myca_card_label}</span>}
              <span className="type-display-m">{c.name}</span>
              {c.myca_tagline && <span className="type-body text-fg-secondary">{c.myca_tagline}</span>}
              <span className="mt-2 w-fit text-sm font-semibold text-fg">
                <span className="link-underline">{d.common.discover}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
