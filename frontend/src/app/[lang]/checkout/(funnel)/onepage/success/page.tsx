import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { getToken } from "@/lib/auth";
import { getLastOrder } from "@/lib/checkout";
import { CheckoutSteps, cta, ctaOutline } from "@/components/checkout/ui";
import { lhref } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Merci pour votre commande !", robots: { index: false } };

/** Confirmation de commande (checkout/onepage/success) : numéro de commande et suite du parcours. */
export default function SuccessPage() {
  return (
    <>
      <CheckoutSteps current="confirmation" />
      <div className="container-site py-10 md:py-16">
        <Suspense fallback={<div className="mx-auto h-64 max-w-xl animate-pulse bg-surface-subtle" aria-busy="true" />}>
          <Confirmation />
        </Suspense>
      </div>
    </>
  );
}

async function Confirmation() {
  const [order, token] = await Promise.all([getLastOrder(), getToken()]);
  if (!order) redirect(await lhref("/checkout/cart"));
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 border-y border-line px-2 py-10 text-center md:py-14">
      <span className="flex size-14 items-center justify-center rounded-full border border-navy-900 text-navy-900">
        <Icon name="check" size={26} strokeWidth={2} />
      </span>
      <p className="type-overline mt-2 text-accent-text">Commande confirmée</p>
      <h1 className="type-display-m text-fg">Merci pour votre commande !</h1>
      <p className="text-[15px] leading-6 text-fg" role="status">
        Votre numéro de commande est : <strong className="font-semibold">{order.number}</strong>
      </p>
      <p className="text-sm leading-5 text-fg-secondary">
        Un e-mail de confirmation{order.email ? <> va être envoyé à <strong className="font-semibold text-fg">{order.email}</strong></> : " va vous être envoyé"} avec le détail
        de votre commande et les informations de suivi.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {token ? (
          <Link href={`/sales/order/view/${order.number}`} className={ctaOutline}>
            <Icon name="file" size={16} />
            Voir ma commande
          </Link>
        ) : (
          <Link href="/sales/guest/form" className={ctaOutline}>
            <Icon name="box" size={16} />
            Suivre ma commande
          </Link>
        )}
        <Link href="/" className={cta}>
          Continuer mes achats
        </Link>
      </div>
    </section>
  );
}
