import type { Metadata } from "next";
import { BecomePartnerView } from "@/components/partner/core/become-partner";

export const metadata: Metadata = {
  title: "Devenir partenaire",
  description: "Vendez MYCA dans votre boutique : dropshipping ou achat de stock au tarif professionnel.",
  alternates: { canonical: "/devenir-partenaire" },
};

/** P17 — « Devenir partenaire » (become-partner.phtml + Candidature/Envoyer), page publique. */
export default function BecomePartnerPage() {
  return <BecomePartnerView />;
}
