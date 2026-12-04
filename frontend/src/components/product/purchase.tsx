"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { addToCart } from "@/app/actions/cart";
import type { ConfigurableOption } from "@/lib/catalog";
import { Icon } from "@/components/icon";

type Variant = { product: { sku: string; stock_status: string; small_image?: { url: string } | null }; attributes: { code: string; value_index: number }[] };

/**
 * Choix des options (couleur en pastilles, taille en carrés de 44 px), disponibilité de la déclinaison
 * et ajout au panier. Les combinaisons en rupture sont barrées.
 * En mobile, une barre d'achat collante (prix + bouton) apparaît quand le bouton principal est passé :
 * elle appelle exactement la même action. Après l'ajout, un dialogue de confirmation reprend le produit
 * et le nombre d'articles renvoyé par le panier.
 */
export function Purchase({
  sku,
  inStock,
  options = [],
  variants = [],
  name,
  image,
  price,
  regularPrice,
}: {
  sku: string;
  inStock: boolean;
  options?: ConfigurableOption[];
  variants?: Variant[];
  /** Pour la barre collante et la confirmation d'ajout (affichage seulement). */
  name: string;
  image?: string | null;
  price: string;
  regularPrice?: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [cartQty, setCartQty] = useState<number | undefined>(undefined);
  const [barVisible, setBarVisible] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const fieldsetRefs = useRef<Record<string, HTMLFieldSetElement | null>>({});
  const confirmRef = useRef<HTMLDialogElement>(null);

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
      // Amène le sélecteur manquant à l'écran (utile depuis la barre collante) et y place le focus.
      const field = missing && fieldsetRefs.current[missing.attribute_code];
      if (field) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        field.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
        field.querySelector("button")?.focus({ preventScroll: true });
      }
      return;
    }
    const uids = options
      .map((o) => o.values.find((v) => v.value_index === selected[o.attribute_code])?.uid)
      .filter((u): u is string => Boolean(u));
    startTransition(async () => {
      const res = await addToCart(sku, uids);
      setMessage({ ok: res.ok, text: res.message });
      if (res.ok) {
        setCartQty(res.quantity);
        confirmRef.current?.showModal();
        router.refresh();
      }
    });
  };

  // Barre collante (mobile) : visible quand le bouton principal est passé au-dessus de l'écran, masquée sur le pied de page.
  useEffect(() => {
    const buy = buyRef.current;
    if (!buy) return;
    let past = false;
    let footer = false;
    const sync = () => setBarVisible(past && !footer);
    // Zone d'observation prolongée vers le bas : le bouton n'en sort qu'en passant au-dessus de l'écran
    // (un saut direct, par ancre ou restauration du défilement, déclenche donc aussi le changement).
    const io = new IntersectionObserver(
      ([e]) => {
        past = !e.isIntersecting;
        sync();
      },
      { rootMargin: "0px 0px 100000px 0px" },
    );
    io.observe(buy);
    // Le pied de page ne masque la barre qu'une fois remonté dans les 40 % supérieurs de l'écran.
    const footIo = new IntersectionObserver(
      ([e]) => {
        footer = e.isIntersecting;
        sync();
      },
      { rootMargin: "0px 0px -60% 0px" },
    );
    const foot = document.querySelector("footer");
    if (foot) footIo.observe(foot);
    return () => {
      io.disconnect();
      footIo.disconnect();
    };
  }, []);

  const disabled = pending || (complete && !available) || (!options.length && !inStock);
  const missingCode = message && !message.ok && !complete ? options.find((o) => selected[o.attribute_code] === undefined)?.attribute_code : undefined;
  const chosenLabels = options
    .map((o) => o.values.find((v) => v.value_index === selected[o.attribute_code])?.label)
    .filter(Boolean)
    .join(" · ");
  const shownInStock = options.length && !complete ? inStock : available;
  /*
   * Vignette de la confirmation : visuel propre à la déclinaison s'il existe (pas l'image générique de Magento) ;
   * sinon le visuel principal, mais seulement s'il n'y a pas de choix de couleur (il ne montrerait qu'une couleur).
   */
  const variantImage = variant?.product.small_image?.url;
  const hasColorChoice = (options.find((o) => o.attribute_code === "myca_color")?.values.length ?? 0) > 1;
  const confirmImage = variantImage && !variantImage.includes("/placeholder/") ? variantImage : hasColorChoice ? null : image;

  return (
    <div className="flex flex-col gap-6">
      {options.map((o) => {
        const isColor = o.attribute_code === "myca_color";
        const chosen = o.values.find((v) => v.value_index === selected[o.attribute_code]);
        const invalid = missingCode === o.attribute_code;
        return (
          <fieldset
            key={o.attribute_code}
            ref={(el) => {
              fieldsetRefs.current[o.attribute_code] = el;
            }}
            aria-describedby={invalid ? "purchase-message" : undefined}
            className="scroll-mt-24"
          >
            <legend className={`type-overline mb-3 ${invalid ? "text-danger" : "text-fg"}`}>
              {o.label} :{chosen && <span className="ms-1 font-medium tracking-normal text-fg-secondary normal-case"> {chosen.label}</span>}
            </legend>
            <div className={`flex flex-wrap ${isColor ? "gap-2.5" : "gap-2"}`}>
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
                        ? `relative size-11 rounded-full p-[3px] ring-1 transition-shadow duration-200 ${on ? "ring-2 ring-navy-900" : invalid ? "ring-danger" : "ring-line hover:ring-line-strong"} ${ok ? "" : "opacity-40"}`
                        : `relative inline-flex h-11 min-w-11 items-center justify-center px-3 text-[13px] font-semibold tracking-wide transition-colors duration-200 ${
                            on
                              ? "bg-navy-900 text-white ring-1 ring-navy-900"
                              : `ring-1 ring-inset ${invalid ? "ring-danger" : "ring-line-strong/60 hover:ring-navy-900"}`
                          } ${ok ? "" : "text-fg-muted line-through decoration-1 opacity-60"}`
                    }
                  >
                    {isColor ? (
                      <span className="block size-full rounded-full border border-black/10" style={{ background: v.swatch_data?.value ?? "#ccc" }} />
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

      <p className={`flex items-center gap-2 text-[13px] font-medium ${shownInStock ? "text-success" : "text-danger"}`}>
        <span className={`size-1.5 rounded-full ${shownInStock ? "bg-success" : "bg-danger"}`} aria-hidden="true" />
        {shownInStock ? "En stock" : "Rupture de stock"}
      </p>

      <div className="flex flex-col gap-3">
        <div ref={buyRef} className="flex gap-2">
          <button type="button" onClick={submit} disabled={disabled} className="btn btn-accent min-h-14 flex-1 text-[13px]">
            <Icon name="cart" size={18} />
            {pending ? "Ajout…" : "Ajouter au panier"}
          </button>
          <button
            type="button"
            aria-label="Ajouter aux favoris"
            className="inline-flex size-14 shrink-0 items-center justify-center ring-1 ring-line-strong/60 ring-inset transition-colors duration-200 hover:ring-navy-900"
          >
            <Icon name="heart" />
          </button>
        </div>

        {message && (
          <p
            id="purchase-message"
            role="status"
            className={`flex items-start gap-2 px-3 py-2.5 text-[13px] leading-5 ${message.ok ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}
          >
            <Icon name={message.ok ? "check-circle" : "alert-circle"} size={16} className="mt-0.5 shrink-0" />
            {message.text}
          </p>
        )}
      </div>

      {/* Barre d'achat collante (mobile / tablette), au-dessus de la barre de navigation. */}
      <div
        aria-hidden={!barVisible}
        inert={!barVisible}
        className={`fixed inset-x-0 bottom-[var(--myca-bottom-nav-h)] z-30 border-t border-line bg-surface/95 px-4 py-2.5 backdrop-blur transition-[translate,opacity] duration-300 ease-premium lg:hidden ${
          barVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] leading-5 font-medium">{name}</p>
            <p className="flex items-baseline gap-2 text-sm tabular-nums">
              <span className={`font-semibold ${regularPrice ? "text-accent-text" : ""}`}>{price}</span>
              {regularPrice && (
                <s className="text-xs text-fg-muted">
                  <span className="sr-only">Prix initial : </span>
                  {regularPrice}
                </s>
              )}
            </p>
          </div>
          <button type="button" onClick={submit} disabled={disabled} className="btn btn-accent min-h-12 shrink-0 px-5">
            <Icon name="cart" size={16} />
            {pending ? "Ajout…" : "Ajouter"}
          </button>
        </div>
      </div>

      {/* Confirmation d'ajout. */}
      <dialog
        ref={confirmRef}
        aria-labelledby="added-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) confirmRef.current?.close();
        }}
        className="myca-added m-0 mt-auto w-full max-w-none bg-surface p-0 text-fg backdrop:bg-navy-950/40 md:m-auto md:w-[28rem]"
      >
        <div className="p-5 md:p-7">
          <div className="flex items-center justify-between gap-4">
            <p id="added-title" className="flex items-center gap-2 text-sm font-semibold text-success">
              <Icon name="check-circle" size={18} /> Produit ajouté au panier.
            </p>
            <button
              type="button"
              onClick={() => confirmRef.current?.close()}
              aria-label="Fermer"
              className="-me-2 inline-flex size-11 items-center justify-center transition-colors hover:bg-gray-100"
            >
              <Icon name="x" size={20} />
            </button>
          </div>
          <div className="mt-4 flex gap-4 border-y border-line py-4">
            {confirmImage && (
              <span className="flex aspect-portrait w-20 shrink-0 items-center justify-center bg-gray-100 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={confirmImage} alt="" className="w-full object-contain mix-blend-multiply" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-6">{name}</p>
              {chosenLabels && <p className="mt-1 text-[13px] text-fg-secondary">{chosenLabels}</p>}
              <p className="mt-2 text-sm font-semibold tabular-nums">{price}</p>
            </div>
          </div>
          {cartQty !== undefined && (
            <p className="mt-3 text-[13px] text-fg-secondary">
              Votre panier contient {cartQty} article{cartQty > 1 ? "s" : ""}.
            </p>
          )}
          <div className="mt-5 grid gap-2">
            <Link href="/checkout/cart" onClick={() => confirmRef.current?.close()} className="btn btn-primary w-full">
              Voir le panier
            </Link>
            <button type="button" onClick={() => confirmRef.current?.close()} className="btn btn-outline w-full">
              Continuer mes achats
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
