import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PageSkeleton } from "@/components/partner/core/ui";
import { ShipmentsView } from "@/components/partner/core/shipments";

export const metadata: Metadata = { title: "Suivi des livraisons – Espace Partenaire B2B", robots: { index: false } };

/** M20 — Suivi des livraisons (shipments.phtml) : ?statut=…&q=…&commande=ID. */
export default function PartnerShipmentsPage({ searchParams }: PageProps<"/[lang]/partenaire/livraisons">) {
  return (
    <>
      <PartnerBanner
        kicker="SUIVI DES LIVRAISONS"
        title="Suivi des livraisons MYCA"
        subtitle="Suivez l’acheminement de vos commandes, du départ de l’atelier jusqu’à la livraison finale."
      />
      <Suspense fallback={<PageSkeleton />}>
        <ShipmentsView searchParams={searchParams} />
      </Suspense>
    </>
  );
}
