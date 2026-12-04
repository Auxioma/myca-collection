import Link from "@/components/i18n/link";
import { productHref, type Badge, type ProductCard as Card } from "@/lib/catalog";
import type { Dictionary } from "@/lib/i18n/dictionaries/fr";
import { getI18n } from "@/lib/i18n/server";

/* Badges : petits, carrés, en capitales (promotion et best-seller en rouge, nouveauté en blanc, rupture en gris). */
const TONES = {
  danger: "bg-red-600 text-white",
  info: "bg-white text-navy-900",
  neutral: "bg-gray-700 text-white",
} as const;

const badgeLabel = (badge: Badge, d: Dictionary) =>
  badge.kind === "sale" ? badge.label : badge.kind === "out" ? d.catalog.badgeOut : badge.kind === "best" ? d.catalog.badgeBest : d.catalog.badgeNew;

/**
 * Carte produit sans cadre (visuel 4/5 sur fond neutre, packshot en fusion « multiply ») : badge, visuel, nom, collection, prix,
 * pastilles de couleur et tailles disponibles. `collections` traduit l'identifiant myca_collection en libellé.
 * Un seul visuel par produit (small_image) : pas de bascule sur une deuxième image au survol, seulement un léger zoom.
 */
export async function ProductCard({
  product,
  collections = {},
  priority = false,
}: {
  product: Card;
  collections?: Record<string, string>;
  priority?: boolean;
}) {
  const { d, price } = await getI18n();
  const { final_price, regular_price } = product.price_range.minimum_price;
  const onSale = final_price.value < regular_price.value;
  const badge = product.badge;
  const colors = product.configurable_options?.find((o) => o.attribute_code === "myca_color")?.values ?? [];
  const sizes = product.configurable_options?.find((o) => o.attribute_code === "myca_size")?.values ?? [];
  const collection = product.myca_collection ? collections[String(product.myca_collection)] : undefined;

  return (
    <Link
      href={productHref(product.url_key)}
      className="group relative flex h-full flex-col gap-3.5"
    >
      <span className="relative block aspect-portrait overflow-hidden bg-gray-100 p-5 md:p-7">
        {product.small_image?.url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.small_image.url}
            alt={product.small_image.label || product.name}
            width={480}
            height={480}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            className="media-zoom size-full object-contain mix-blend-multiply"
          />
        )}
        {badge && (
          <span className={`absolute top-2.5 left-2.5 px-1.5 py-1 text-[10px] leading-none font-semibold tracking-[0.12em] uppercase md:top-3 md:left-3 md:px-2 ${TONES[badge.tone]}`}>
            {badgeLabel(badge, d)}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1 pb-1">
        <span className="text-sm leading-5 font-medium text-fg decoration-1 underline-offset-4 group-hover:underline">{product.name}</span>
        {collection && <span className="text-xs leading-4 text-fg-muted">{collection}</span>}
        <span className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums">
          <span className={`font-semibold ${onSale ? "text-accent-text" : "text-fg"}`}>{price(final_price)}</span>
          {onSale && (
            <s className="text-xs text-fg-muted">
              <span className="sr-only">{d.common.originalPrice} </span>
              {price(regular_price)}
            </s>
          )}
        </span>
        {colors.length > 0 && (
          <span className="mt-1.5 flex gap-1.5" aria-label={d.catalog.colors.replace("{list}", colors.map((c) => c.label).join(", "))}>
            {colors.map((c) => (
              <span
                key={c.value_index}
                className="size-3 rounded-full border border-black/15"
                style={{ background: c.swatch_data?.value ?? "#ccc" }}
                title={c.label}
              />
            ))}
          </span>
        )}
        {sizes.length > 0 && (
          <span className="text-[11px] leading-4 tracking-wide text-fg-muted" aria-label={d.catalog.sizes.replace("{list}", sizes.map((s) => s.label).join(", "))}>
            {sizes.map((s) => s.label).join(" · ")}
          </span>
        )}
      </span>
    </Link>
  );
}

/** Grille : 2 colonnes en mobile, 3 en tablette, 4 en desktop (3 à côté de la colonne de filtres). */
const gridCols = (withSidebar: boolean) =>
  `grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-12 ${withSidebar ? "" : "xl:grid-cols-4"}`;

export function ProductGrid({
  products,
  collections,
  priorityCount = 0,
  withSidebar = false,
}: {
  products: Card[];
  collections?: Record<string, string>;
  priorityCount?: number;
  withSidebar?: boolean;
}) {
  return (
    <ul className={gridCols(withSidebar)}>
      {products.map((p, i) => (
        <li key={p.uid} className="min-w-0">
          <ProductCard product={p} collections={collections} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className={gridCols(false)} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex flex-col gap-2.5">
          <span className="block aspect-portrait animate-pulse bg-gray-100" />
          <span className="h-4 w-3/4 animate-pulse rounded bg-surface-subtle" />
          <span className="h-4 w-1/3 animate-pulse rounded bg-surface-subtle" />
        </li>
      ))}
    </ul>
  );
}
