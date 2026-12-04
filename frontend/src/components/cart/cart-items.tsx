"use client";

import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { removeCartItem, updateCartItem } from "@/app/actions/cart";
import { formatPrice, productHref } from "@/components/checkout/format";
import type { CartItem } from "@/lib/checkout";
import { Alert } from "@/components/checkout/ui";

/** Vignette de la variante choisie si elle en a une, sinon celle du produit (comme getProductForThumbnail). */
export function itemImage(item: CartItem): string | null {
  const variant = item.configured_variant?.thumbnail?.url;
  if (variant && !variant.includes("/placeholder/")) return variant;
  return item.product.thumbnail?.url ?? null;
}

/** Libellé des options d'une ligne : « Couleur : Blanc · Taille : M ». */
export function itemOptions(item: CartItem) {
  return [
    ...(item.configurable_options ?? []).map((o) => `${o.option_label} : ${o.value_label}`),
    ...(item.customizable_options ?? []).map((o) => `${o.label} : ${o.values.map((v) => v.label || v.value).join(", ")}`),
  ].join(" · ");
}

/** Ligne du panier (php-cart/item/default.phtml) : vignette, options, réf., stock faible, quantité −/+, prix, suppression. */
function CartLine({ item, onError }: { item: CartItem; onError: (message: string | null) => void }) {
  const router = useRouter();
  const [qty, setQty] = useState(item.quantity);
  const [pending, start] = useTransition();
  const name = item.product.name;
  const img = itemImage(item);
  const optionText = itemOptions(item);

  const commit = (next: number) => {
    if (!Number.isFinite(next) || next < 1) {
      setQty(item.quantity);
      return;
    }
    setQty(next);
    if (next === item.quantity) return;
    start(async () => {
      const r = await updateCartItem(item.uid, next);
      onError(r.ok ? null : (r.error ?? "La mise à jour du panier a échoué."));
      if (!r.ok) setQty(item.quantity);
      router.refresh();
    });
  };

  const remove = () =>
    start(async () => {
      const r = await removeCartItem(item.uid);
      onError(r.ok ? null : (r.error ?? "La suppression a échoué."));
      router.refresh();
    });

  return (
    <article className={`relative flex gap-3 md:gap-4 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <div className="flex aspect-portrait w-20 shrink-0 items-center justify-center overflow-hidden bg-surface-subtle p-1.5 md:w-24">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={item.product.thumbnail?.label || name} width={96} height={120} className="max-h-full max-w-full object-contain mix-blend-multiply" />
        )}
      </div>

      <div className="flex min-w-0 grow flex-col gap-3 md:flex-row md:items-center md:gap-4">
        <div className="flex min-w-0 grow flex-col gap-0.5 pe-11 md:pe-0">
          <h3 className="font-display text-[17px] leading-6 font-medium text-fg">
            {item.product.url_key ? (
              <Link href={productHref(item.product.url_key)} className="hover:underline">{name}</Link>
            ) : (
              name
            )}
          </h3>
          {optionText && <p className="mt-0.5 text-[13px] leading-5 text-fg-secondary">{optionText}</p>}
          <p className="text-xs leading-4 text-fg-muted">Réf. {item.configured_variant?.sku ?? item.product.sku}</p>
          {item.myca_low_stock_qty !== null && (
            <p className="mt-1.5 inline-flex items-center gap-1 self-start bg-warning-bg px-2 py-[3px] text-[11px] leading-4 font-semibold tracking-[0.06em] whitespace-nowrap text-warning uppercase">
              Plus que {item.myca_low_stock_qty} en stock
            </p>
          )}
          {item.errors?.map((e) => (
            <p key={e.message} className="mt-1 text-xs leading-4 text-danger">{e.message}</p>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:flex-nowrap md:justify-end">
          <div className="flex h-11 items-center ring-1 ring-line-strong/60 ring-inset">
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center text-lg text-fg transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
              disabled={pending || qty <= 1}
              onClick={() => commit(qty - 1)}
              aria-label={`Diminuer la quantité de ${name}`}
            >
              −
            </button>
            <label>
              <span className="sr-only">Quantité de {name}</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                value={qty}
                disabled={pending}
                onChange={(e) => setQty(e.target.valueAsNumber)}
                onBlur={(e) => commit(e.target.valueAsNumber)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commit(e.currentTarget.valueAsNumber);
                }}
                className="w-12 border-0 bg-transparent text-center text-base font-semibold tabular-nums [appearance:textfield] md:text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center text-lg text-fg transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
              disabled={pending}
              onClick={() => commit(qty + 1)}
              aria-label={`Augmenter la quantité de ${name}`}
            >
              +
            </button>
          </div>

          <p className="flex flex-col items-end text-right md:min-w-24">
            <span className="text-[15px] leading-5 font-semibold text-fg tabular-nums md:text-base">
              <span className="sr-only">Total de la ligne </span>
              {formatPrice(item.prices.row_total_including_tax)}
            </span>
            <span className="text-xs leading-4 whitespace-nowrap text-fg-secondary">
              {formatPrice(item.prices.price_including_tax)} / pièce
            </span>
          </p>

          <div className="absolute top-0 right-0 flex items-center md:static">
            <button
              type="button"
              onClick={remove}
              disabled={pending}
              className="inline-flex size-11 items-center justify-center text-fg-secondary transition-colors hover:text-danger focus-visible:outline-2 focus-visible:outline-navy-900"
              aria-label={`Supprimer ${name}`}
            >
              <Icon name="trash" size={18} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function CartItems({ items }: { items: CartItem[] }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      <ul className="divide-y divide-line border-b border-line">
        {items.map((item) => (
          // La clé inclut la quantité : après rafraîchissement, la ligne repart de la valeur Magento.
          <li key={`${item.uid}-${item.quantity}`} className="py-5 md:py-6">
            <CartLine item={item} onError={setError} />
          </li>
        ))}
      </ul>
    </>
  );
}
