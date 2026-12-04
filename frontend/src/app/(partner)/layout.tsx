import { Suspense } from "react";
import { PartnerNav } from "@/components/partner/partner-nav";
import { PartnerIdentity, PartnerNavHeader } from "@/components/partner/partner-ui";

/**
 * Coque de l'espace partenaire B2B : menu latéral + contenu. Le nom/logo de la boutique arrive dans sa
 * zone Suspense ; chaque page lit ses données (partnerGql) dans la sienne. Sans session : src/proxy.ts.
 */
export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-site py-4 md:py-6">
      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <PartnerNav
          header={
            <Suspense fallback={<PartnerIdentity name="Espace partenaire" />}>
              <PartnerNavHeader />
            </Suspense>
          }
        />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
