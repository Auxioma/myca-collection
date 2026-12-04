import type { Metadata } from "next";
import { Suspense } from "react";
import { requireToken } from "@/lib/auth";
import { getSavedCards, getStripeConfig } from "@/lib/checkout";
import { AccountBanner, AccountSkeleton } from "@/components/account/account-ui";
import { SavedCards } from "@/components/checkout/saved-cards";

export const metadata: Metadata = { title: "Mes moyens de paiement", robots: { index: false } };

const PATH = "/stripe/customer/paymentmethods";

/** Cartes enregistrées chez Stripe (équivalent de stripe/customer/paymentmethods du module Stripe). */
async function PaymentMethods() {
  const token = await requireToken(PATH);
  const [cards, stripe] = await Promise.all([getSavedCards(token), getStripeConfig()]);
  return <SavedCards cards={cards} stripeKey={stripe?.apiKey ?? null} />;
}

export default function PaymentMethodsPage() {
  return (
    <>
      <AccountBanner title="Mes moyens de paiement" subtitle="Vos cartes enregistrées pour payer plus vite." />
      <Suspense fallback={<AccountSkeleton />}>
        <PaymentMethods />
      </Suspense>
    </>
  );
}
