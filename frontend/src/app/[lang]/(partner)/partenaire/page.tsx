import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PageSkeleton } from "@/components/partner/core/ui";
import { DashboardView } from "@/components/partner/core/dashboard";

export const metadata: Metadata = { title: "Espace Partenaire B2B", robots: { index: false } };

/** M16 — Tableau de bord partenaire (dashboard.phtml). */
export default function PartnerDashboardPage() {
  return (
    <>
      <PartnerBanner
        kicker="MON TABLEAU DE BORD"
        title="Partenaire MYCA"
        subtitle="Gérez vos commandes clients, vos marges et vos expéditions en toute simplicité."
      />
      <Suspense fallback={<PageSkeleton />}>
        <DashboardView />
      </Suspense>
    </>
  );
}
