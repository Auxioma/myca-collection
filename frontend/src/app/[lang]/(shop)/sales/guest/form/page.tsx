import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isLoggedIn } from "@/lib/auth";
import { getCountries } from "@/lib/account";
import { ListingHeader } from "@/components/catalog/listing-header";
import { GuestOrderLookup } from "@/components/sales/guest-order-lookup";
import { lhref } from "@/lib/i18n/server";

/** Suivi de commande sans compte (Magento sales/guest/form) : requête GraphQL guestOrder. */
export const metadata: Metadata = {
  title: "Suivi de commande",
  description: "Suivez votre commande MYCA avec son numéro, votre adresse e-mail et votre nom de famille.",
  robots: { index: false },
};

/** Client connecté : ses commandes sont dans son espace client. */
async function Lookup() {
  if (await isLoggedIn()) redirect(await lhref("/sales/order/history"));
  const countries = Object.fromEntries((await getCountries()).map((c) => [c.id, c.name]));
  return <GuestOrderLookup countries={countries} />;
}

export default function GuestOrderPage() {
  return (
    <>
      <ListingHeader
        crumbs={[{ label: "Aide & services", href: "/aide" }, { label: "Suivi de commande" }]}
        overline="Service client"
        title="Suivi de commande"
        text="Commande passée sans compte : retrouvez son statut, son contenu et le suivi du colis."
      />
      <div className="container-site section-y-sm">
        <Suspense fallback={<div className="h-80 max-w-2xl animate-pulse bg-surface-subtle" aria-busy="true" />}>
          <Lookup />
        </Suspense>
      </div>
    </>
  );
}
