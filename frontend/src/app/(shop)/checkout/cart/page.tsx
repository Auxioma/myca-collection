import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { getCart } from "@/lib/checkout";
import { CartItems } from "@/components/cart/cart-items";
import { CouponForm } from "@/components/cart/coupon-form";
import { CartQuoteRequest } from "@/components/quote/cart-request";
import { btnPrimary, card, cardTitle, CheckoutSteps, RelayProgress, Reassurance, Totals } from "@/components/checkout/ui";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false } };

/** Panier (P06, Magento_Checkout php-cart) : articles à gauche ; récapitulatif, code promo et réassurance à droite. */
export default function CartPage({ searchParams }: PageProps<"/checkout/cart">) {
  return (
    <>
      <CheckoutSteps current="cart" />
      <div className="container-site py-4 md:py-6">
        <Suspense fallback={<CartSkeleton />}>
          <CartContent searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

function CartSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_332px]" aria-busy="true">
      <div className="h-48 animate-pulse rounded-lg bg-surface-subtle" />
      <div className="h-72 animate-pulse rounded-lg bg-surface-subtle" />
    </div>
  );
}

function EmptyCart() {
  return (
    <section className="flex flex-col items-center border-y border-line px-6 py-16 text-center md:my-6 md:py-24">
      <span className="font-logo text-5xl leading-none text-navy-900/15" aria-hidden="true">M</span>
      <h1 className="type-display-m mt-5 max-w-lg text-fg">Votre panier est vide</h1>
      <p className="type-body mt-3 max-w-md text-fg-secondary">Découvrez nos capsules et la ligne MYCA Signature.</p>
      <Link href="/collections" className="btn btn-primary mt-8">
        Voir les collections
      </Link>
    </section>
  );
}

async function CartContent({ searchParams }: Pick<PageProps<"/checkout/cart">, "searchParams">) {
  const [sp, { cart, token }] = await Promise.all([searchParams, getCart()]);
  if (!cart || cart.items.length === 0) return <EmptyCart />;
  const n = cart.total_quantity;
  const blocked = cart.items.some((i) => i.errors?.length);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 pb-20 md:pb-0 lg:grid-cols-[minmax(0,1fr)_332px] lg:items-start">
      <section className={`${card} p-4`} aria-labelledby="myca-cart-title">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h1 id="myca-cart-title" className="flex items-baseline gap-2 font-display text-2xl leading-8 font-medium text-fg">
            Mon panier
            <span className="font-sans text-xs leading-4 font-normal text-fg-secondary">
              ({n} article{n > 1 ? "s" : ""})
            </span>
          </h1>
          <Link href="/" className="ms-auto inline-flex min-h-11 items-center gap-1 text-xs leading-4 font-semibold text-accent-text hover:underline">
            Continuer mes achats
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
        <CartItems items={cart.items} />
      </section>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-4" aria-label="Récapitulatif de la commande">
        <section className={`${card} p-4`}>
          <h2 className={`${cardTitle} mb-2`}>
            <Icon name="file" size={18} className="text-gold-700" />
            Récapitulatif
          </h2>
          <Totals cart={cart} />
          {cart.myca_free_relay && <RelayProgress relay={cart.myca_free_relay} />}
          <div className="fixed inset-x-0 bottom-[var(--myca-bottom-nav-h)] z-20 border-t border-line bg-surface p-3 md:static md:mt-3 md:border-0 md:p-0 lg:bottom-0">
            {blocked ? (
              <p className={`${btnPrimary} w-full opacity-50`} aria-disabled="true">
                <Icon name="lock" size={16} />
                Passer la commande
              </p>
            ) : (
              <Link href="/checkout" className={`${btnPrimary} w-full`}>
                <Icon name="lock" size={16} />
                Passer la commande
              </Link>
            )}
          </div>
          <p className="mt-2 text-center text-xs leading-4 text-fg-secondary">Paiement sécurisé par un prestataire agréé</p>
          <CartQuoteRequest loggedIn={Boolean(token)} open={sp.devis === "1"} />
        </section>
        <CouponForm code={cart.applied_coupons?.[0]?.code ?? null} />
        <Reassurance />
      </aside>
    </div>
  );
}
