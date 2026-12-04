import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { getToken } from "@/lib/auth";
import { getLastOrder } from "@/lib/checkout";
import { btnPrimary, btnSecondary, card, CheckoutSteps } from "@/components/checkout/ui";

export const metadata: Metadata = { title: "Merci pour votre commande !", robots: { index: false } };

/** Confirmation de commande (checkout/onepage/success) : numéro de commande et suite du parcours. */
export default function SuccessPage() {
  return (
    <>
      <CheckoutSteps current="confirmation" />
      <div className="container-site py-6 md:py-10">
        <Suspense fallback={<div className="mx-auto h-64 max-w-xl animate-pulse rounded-lg bg-surface-subtle" aria-busy="true" />}>
          <Confirmation />
        </Suspense>
      </div>
    </>
  );
}

async function Confirmation() {
  const [order, token] = await Promise.all([getLastOrder(), getToken()]);
  if (!order) redirect("/checkout/cart");
  return (
    <section className={`${card} mx-auto flex max-w-xl flex-col items-center gap-4 p-6 text-center md:p-8`}>
      <span className="flex size-14 items-center justify-center rounded-pill bg-success-bg text-success">
        <Icon name="check-circle" size={30} />
      </span>
      <h1 className="font-display text-2xl leading-[30px] font-semibold text-fg md:text-[28px] md:leading-9">Merci pour votre commande !</h1>
      <p className="text-[15px] leading-6 text-fg" role="status">
        Votre numéro de commande est : <strong className="font-semibold">{order.number}</strong>
      </p>
      <p className="text-sm leading-5 text-fg-secondary">
        Un e-mail de confirmation{order.email ? <> va être envoyé à <strong className="font-semibold text-fg">{order.email}</strong></> : " va vous être envoyé"} avec le détail
        de votre commande et les informations de suivi.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {token && (
          <Link href={`/sales/order/view/${order.number}`} className={btnSecondary}>
            <Icon name="file" size={16} />
            Voir ma commande
          </Link>
        )}
        <Link href="/" className={btnPrimary}>
          Continuer mes achats
        </Link>
      </div>
    </section>
  );
}
