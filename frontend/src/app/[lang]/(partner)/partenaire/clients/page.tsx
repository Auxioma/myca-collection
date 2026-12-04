import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PageSkeleton } from "@/components/partner/core/ui";
import { CustomersView } from "@/components/partner/core/customers";

export const metadata: Metadata = { title: "Mes clients – Espace Partenaire B2B", robots: { index: false } };

/** M24 — Mes clients (customers.phtml) : ?segment=…&q=…&client=ID (identifiant opaque). */
export default function PartnerCustomersPage({ searchParams }: PageProps<"/[lang]/partenaire/clients">) {
  return (
    <>
      <PartnerBanner kicker="MES CLIENTS" title="Mes clients MYCA" subtitle="Retrouvez les clients livrés en dropshipping et leurs commandes." />
      <Suspense fallback={<PageSkeleton />}>
        <CustomersView searchParams={searchParams} />
      </Suspense>
    </>
  );
}
