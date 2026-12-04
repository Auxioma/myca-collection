import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCountries, type Address } from "@/lib/account";
import { gql } from "@/lib/magento";
import { getCart, getSavedCards, getStripeConfig } from "@/lib/checkout";
import { CheckoutApp } from "@/components/checkout/checkout-app";
import { CheckoutSteps } from "@/components/checkout/ui";
import { lhref } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };

/** Tunnel de commande headless : identification, livraison, paiement Stripe (Payment Element). */
export default function CheckoutPage({ searchParams }: PageProps<"/[lang]/checkout">) {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <Checkout searchParams={searchParams} />
    </Suspense>
  );
}

function CheckoutSkeleton() {
  return (
    <>
      <CheckoutSteps current="identification" />
      <div className="container-site grid gap-8 py-6 md:py-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12" aria-busy="true">
        <div className="h-96 animate-pulse bg-surface-subtle" />
        <div className="h-72 animate-pulse bg-surface-subtle" />
      </div>
    </>
  );
}

const ADDRESS = `id firstname lastname company street city postcode country_code telephone default_shipping default_billing`;

async function Checkout({ searchParams }: Pick<PageProps<"/[lang]/checkout">, "searchParams">) {
  const [sp, { cart, token }] = await Promise.all([searchParams, getCart()]);
  if (!cart || cart.items.length === 0) redirect(await lhref("/checkout/cart"));
  if (cart.items.some((i) => i.errors?.length)) redirect(await lhref("/checkout/cart"));

  const [countries, stripe, customer, cards] = await Promise.all([
    getCountries(),
    getStripeConfig(),
    token
      ? gql<{ customer: { firstname: string; lastname: string; email: string; addresses: Address[] } }>(
          `{ customer { firstname lastname email addresses { ${ADDRESS} } } }`,
          { token, strict: true },
        ).then((d) => d.customer)
      : null,
    token ? getSavedCards(token) : [],
  ]);

  const order = typeof sp.commande === "string" && /^\d+$/.test(sp.commande) ? sp.commande : null;
  const notice =
    sp.paiement === "echec"
      ? `Le paiement${order ? ` de la commande n° ${order}` : ""} n’a pas abouti (authentification refusée ou abandonnée). Votre panier a été restauré : vous pouvez réessayer.`
      : null;

  return <CheckoutApp key={cart.id} initialCart={cart} initialNotice={notice} countries={countries} stripe={stripe} customer={customer} savedCards={cards} />;
}
