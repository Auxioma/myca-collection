"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { addToCart } from "@/app/actions/cart";
import type { ConfigurableOption } from "@/lib/catalog";
import { Icon } from "@/components/icon";

type Variant = { product: { sku: string; stock_status: string }; attributes: { code: string; value_index: number }[] };

/**
 * Choix des options (couleur en pastilles, taille en boutons), disponibilité de la déclinaison
 * et ajout au panier. Les combinaisons en rupture sont barrées.
 */
export function Purchase({
  sku,
  inStock,
  options = [],
  variants = [],
}: {
  sku: string;
  inStock: boolean;
  options?: ConfigurableOption[];
  variants?: Variant[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const complete = options.every((o) => selected[o.attribute_code] !== undefined);

  const variant = useMemo(
    () =>
      complete
        ? variants.find((v) => v.attributes.every((a) => selected[a.code] === a.value_index))
        : undefined,
    [complete, selected, variants],
  );

  /** Une valeur reste choisissable s'il existe une déclinaison en stock compatible avec les autres choix. */
  const isAvailable = (code: string, valueIndex: number) =>
    variants.some(
      (v) =>
        v.product.stock_status === "IN_STOCK" &&
        v.attributes.every((a) => (a.code === code ? a.value_index === valueIndex : selected[a.code] === undefined || selected[a.code] === a.value_index)),
    );

  const available = options.length ? variant?.product.stock_status === "IN_STOCK" : inStock;

  const submit = () => {
    if (!complete) {
      const missing = options.find((o) => selected[o.attribute_code] === undefined);
      setMessage({ ok: false, text: `Choisissez une ${missing?.label.toLowerCase()}.` });
      return;
    }
    const uids = options
      .map((o) => o.values.find((v) => v.value_index === selected[o.attribute_code])?.uid)
      .filter((u): u is string => Boolean(u));
    startTransition(async () => {
      const res = await addToCart(sku, uids);
      setMessage({ ok: res.ok, text: res.message });
      if (res.ok) router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {options.map((o) => {
        const isColor = o.attribute_code === "myca_color";
        const chosen = o.values.find((v) => v.value_index === selected[o.attribute_code]);
        return (
          <fieldset key={o.attribute_code}>
            <legend className="mb-2 text-sm font-semibold">
              {o.label} :{chosen && <span className="font-normal text-fg-secondary"> {chosen.label}</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {o.values.map((v) => {
                const on = selected[o.attribute_code] === v.value_index;
                const ok = isAvailable(o.attribute_code, v.value_index);
                return (
                  <button
                    key={v.value_index}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${v.label}${ok ? "" : " (indisponible)"}`}
                    title={v.label}
                    onClick={() => {
                      setMessage(null);
                      setSelected((s) => ({ ...s, [o.attribute_code]: v.value_index }));
                    }}
                    className={
                      isColor
                        ? `relative size-11 rounded-md border-2 p-0.5 ${on ? "border-fg" : "border-line hover:border-line-strong"} ${ok ? "" : "opacity-40"}`
                        : `relative min-h-10 min-w-12 rounded-md border px-3 text-sm font-semibold ${on ? "border-fg bg-fg text-white" : "border-line-strong hover:border-fg"} ${ok ? "" : "text-fg-muted line-through"}`
                    }
                  >
                    {isColor ? (
                      <span className="block size-full rounded-[4px] border border-line" style={{ background: v.swatch_data?.value ?? "#ccc" }} />
                    ) : (
                      v.label
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {(() => {
        const shownInStock = options.length && !complete ? inStock : available;
        return (
          <p className={`text-sm font-medium ${shownInStock ? "text-success" : "text-danger"}`}>
            {shownInStock ? "En stock" : "Rupture de stock"}
          </p>
        );
      })()}

      <div className="myca-pdp-buy flex gap-2 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-[var(--myca-bottom-nav-h)] max-lg:z-30 max-lg:border-t max-lg:border-line max-lg:bg-surface max-lg:p-3">
        <button
          type="button"
          onClick={submit}
          disabled={pending || (complete && !available) || (!options.length && !inStock)}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md bg-accent px-5 text-[15px] font-semibold text-on-accent hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon name="cart" size={20} />
          {pending ? "Ajout…" : "Ajouter au panier"}
        </button>
        <button type="button" aria-label="Ajouter aux favoris" className="inline-flex size-12 items-center justify-center rounded-md border border-line-strong hover:border-fg">
          <Icon name="heart" />
        </button>
      </div>

      {message && (
        <p role="status" className={`rounded-md px-3 py-2 text-sm ${message.ok ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
