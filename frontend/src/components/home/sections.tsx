import Link from "next/link";
import { categoryHref, type CategoryNode } from "@/lib/catalog";
import { Icon } from "@/components/icon";

export function SectionHeading({
  title,
  subtitle,
  link,
}: {
  title: string;
  subtitle?: string;
  link?: [string, string];
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-5">
      <div>
        <h2 className="text-[26px] leading-8 font-semibold md:text-[32px] md:leading-10">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-fg-secondary">{subtitle}</p>}
      </div>
      {link && (
        <Link
          href={link[1]}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-accent px-3.5 text-sm font-semibold text-accent-text hover:bg-red-50"
        >
          <Icon name="arrow-right" size={16} />
          {link[0]}
        </Link>
      )}
    </div>
  );
}

const plural = (n: number) => `${n} modèle${n > 1 ? "s" : ""}`;

/** Cartes « Acheter par catégorie » : visuel, nom, nombre de modèles, lien. */
export function CategoryCards({ categories }: { categories: CategoryNode[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {categories.map((c) => (
        <li key={c.uid} className="min-w-0">
          <Link href={categoryHref(c.url_path)} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface hover:shadow-card">
            <span className="block aspect-[4/3] bg-white">
              {c.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt="" loading="lazy" className="size-full object-contain p-2" />
              )}
            </span>
            <span className="flex flex-col gap-0.5 px-3 pt-2 pb-3">
              <span className="text-sm font-semibold">{c.name}</span>
              {c.product_count !== undefined && <span className="text-xs text-fg-muted">{plural(c.product_count)}</span>}
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent-text group-hover:underline">
                Voir les {c.name.toLowerCase()} <Icon name="arrow-right" size={12} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Cartes de collections : photo, libellé « Capsule », nom, accroche, « Découvrir ». */
export function CollectionCards({ collections }: { collections: CategoryNode[] }) {
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
      {collections.map((c) => (
        <li key={c.uid} className="w-[78%] shrink-0 snap-start md:w-auto">
          <Link href={categoryHref(c.url_path)} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface hover:shadow-card">
            <span className="block aspect-[16/10] overflow-hidden bg-surface-subtle">
              {c.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
              )}
            </span>
            <span className="flex flex-col gap-1 px-4 pt-3 pb-4">
              {c.myca_card_label && <span className="text-[11px] font-semibold tracking-wider text-accent-text uppercase">{c.myca_card_label}</span>}
              <span className="text-[15px] font-semibold">{c.name}</span>
              {c.myca_tagline && <span className="text-sm text-fg-secondary">{c.myca_tagline}</span>}
              <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-accent-text group-hover:underline">
                Découvrir <Icon name="arrow-right" size={14} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
