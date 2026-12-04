import type { Viewport } from "next";
import { Suspense } from "react";
import { PartnerNav } from "@/components/partner/partner-nav";
import { PartnerFooter, PartnerHeader, PartnerIdentity, PartnerNavHeader } from "@/components/partner/partner-ui";

export const viewport: Viewport = { themeColor: "#0a1428" };

/**
 * Coque de l'espace partenaire B2B (Hyvä myca_partner_space.xml) : en-tête et pied de page « Partenaire B2B »,
 * menu latéral + contenu, identité myca-partner. Pas de barre de navigation mobile (retirée aussi dans Hyvä).
 * Nom/logo et coordonnées arrivent dans leurs zones Suspense ; chaque page lit ses données (partnerGql) dans la
 * sienne. Sans session : src/proxy.ts.
 */
export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="myca-partner flex flex-1 flex-col bg-surface-page">
      <PartnerHeader />
      <main id="main" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-4">
        <div className="grid gap-4 lg:grid-cols-[268px_minmax(0,1fr)]">
          <PartnerNav
            header={
              <Suspense fallback={<PartnerIdentity name="Espace partenaire" />}>
                <PartnerNavHeader />
              </Suspense>
            }
          />
          <div className="min-w-0">{children}</div>
        </div>
      </main>
      <PartnerFooter />
    </div>
  );
}
