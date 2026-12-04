import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PageSkeleton } from "@/components/partner/core/ui";
import { InvoicesView } from "@/components/partner/core/invoices";

export const metadata: Metadata = { title: "Mes factures – Espace Partenaire B2B", robots: { index: false } };

/** M22 — Mes factures (invoices.phtml) : ?statut=…&q=…&facture=ID. */
export default function PartnerInvoicesPage({ searchParams }: PageProps<"/[lang]/partenaire/factures">) {
  return (
    <>
      <PartnerBanner kicker="MES FACTURES" title="Mes factures MYCA" subtitle="Consultez et téléchargez les factures émises par MYCA à votre boutique." />
      <Suspense fallback={<PageSkeleton />}>
        <InvoicesView searchParams={searchParams} />
      </Suspense>
    </>
  );
}
