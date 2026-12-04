import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { HeroMedia } from "./hero-media";

/**
 * Bandeau éditorial des listes (catégorie, collection, recherche) : fil d'Ariane discret, surtitre, titre Fraunces,
 * texte et mention du nombre de produits ; visuel à droite seulement s'il existe (voir HeroMedia pour la définition).
 */
export function ListingHeader({
  crumbs,
  overline,
  title,
  text,
  meta,
  image,
}: {
  crumbs: Crumb[];
  overline?: string | null;
  title: React.ReactNode;
  text?: string | null;
  meta?: string | null;
  image?: string | null;
}) {
  return (
    <section className="border-b border-line bg-surface-subtle">
      <div className="container-site">
        <Breadcrumbs items={crumbs} />
        <div className={`grid gap-6 pb-8 md:items-stretch md:gap-10 md:pb-12 ${image ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]" : ""}`}>
          <div className="flex flex-col justify-center py-2 md:py-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex" aria-hidden="true">
                <span className="h-0.5 w-4 bg-flag-blue" />
                <span className="h-0.5 w-4 bg-gray-300" />
                <span className="h-0.5 w-4 bg-brand-red" />
              </span>
              {overline && <p className="type-overline text-accent-text">{overline}</p>}
            </div>
            <h1 className="type-display-l max-w-[18ch] text-fg">{title}</h1>
            {text && <p className="type-body mt-4 max-w-xl text-fg-secondary">{text}</p>}
            {meta && <p className="type-small mt-5 text-fg-muted tabular-nums">{meta}</p>}
          </div>
          {image && <HeroMedia src={image} />}
        </div>
      </div>
    </section>
  );
}
