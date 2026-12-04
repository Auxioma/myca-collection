import Link from "next/link";
import { formatPrice, productHref, type ProductCard as Card } from "@/lib/catalog";

const TONES = {
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  neutral: "bg-gray-100 text-gray-700",
} as const;

/**
 * Carte produit (même présentation que la grille Hyvä) : badge, visuel, nom, collection, prix,
 * pastilles de couleur et tailles disponibles. `collections` traduit l'identifiant myca_collection en libellé.
 */
export function ProductCard({
  product,
  collections = {},
  priority = false,
}: {
  product: Card;
  collections?: Record<string, string>;
  priority?: boolean;
}) {
  const { final_price, regular_price } = product.price_range.minimum_price;
  const onSale = final_price.value < regular_price.value;
  const badge = product.badge;
  const colors = product.configurable_options?.find((o) => o.attribute_code === "myca_color")?.values ?? [];
  const sizes = product.configurable_options?.find((o) => o.attribute_code === "myca_size")?.values ?? [];
  const collection = product.myca_collection ? collections[String(product.myca_collection)] : undefined;

  return (
    <Link
      href={productHref(product.url_key)}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-shadow hover:shadow-card"
    >
      <span className="relative block aspect-square bg-white p-3">
        {product.small_image?.url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.small_image.url}
            alt={product.small_image.label || product.name}
            width={480}
            height={480}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            className="size-full object-contain transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        )}
        {badge && (
          <span className={`absolute top-2.5 left-2.5 rounded-pill px-2 py-0.5 text-[11px] leading-4 font-semibold ${TONES[badge.tone]}`}>
            {badge.label}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1 px-3 pt-1 pb-3.5">
        <span className="text-sm leading-5 font-semibold group-hover:underline">{product.name}</span>
        {collection && <span className="text-xs leading-4 text-fg-muted">{collection}</span>}
        <span className="mt-0.5 flex items-baseline gap-2 text-sm tabular-nums">
          <span className="font-semibold">{formatPrice(final_price)}</span>
          {onSale && <s className="text-xs text-fg-muted">{formatPrice(regular_price)}</s>}
        </span>
        {colors.length > 0 && (
          <span className="mt-1 flex gap-1" aria-label={`Couleurs : ${colors.map((c) => c.label).join(", ")}`}>
            {colors.map((c) => (
              <span
                key={c.value_index}
                className="size-3.5 rounded-full border border-line-strong"
                style={{ background: c.swatch_data?.value ?? "#ccc" }}
                title={c.label}
              />
            ))}
          </span>
        )}
        {sizes.length > 0 && (
          <span className="text-xs text-fg-muted" aria-label={`Tailles : ${sizes.map((s) => s.label).join(", ")}`}>
            {sizes.map((s) => s.label).join(" · ")}
          </span>
        )}
      </span>
    </Link>
  );
}

export function ProductGrid({
  products,
  collections,
  priorityCount = 0,
}: {
  products: Card[];
  collections?: Record<string, string>;
  priorityCount?: number;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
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
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex flex-col gap-2.5 rounded-lg border border-line p-3">
          <span className="block aspect-square animate-pulse rounded-md bg-surface-subtle" />
          <span className="h-4 w-3/4 animate-pulse rounded bg-surface-subtle" />
          <span className="h-4 w-1/3 animate-pulse rounded bg-surface-subtle" />
        </li>
      ))}
    </ul>
  );
}
