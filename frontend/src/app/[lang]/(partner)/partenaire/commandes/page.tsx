import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PageSkeleton } from "@/components/partner/core/ui";
import { OrdersView } from "@/components/partner/core/orders";

export const metadata: Metadata = { title: "Mes commandes – Espace Partenaire B2B", robots: { index: false } };

/** M19 — Mes commandes (orders.phtml) : ?statut=…&periode=…&q=…&commande=ID. */
export default function PartnerOrdersPage({ searchParams }: PageProps<"/[lang]/partenaire/commandes">) {
  return (
    <>
      <PartnerBanner
        kicker="MES COMMANDES"
        title="Suivi de mes commandes"
        subtitle="Consultez, gérez et suivez vos commandes MYCA en temps réel (préparation, expédition, livraison)."
      />
      <Suspense fallback={<PageSkeleton />}>
        <OrdersView searchParams={searchParams} />
      </Suspense>
    </>
  );
}
