import type { Metadata } from "next";
import { BecomePartnerView } from "@/components/partner/core/become-partner";

/** Adresse historique de la page Magento (réécriture /devenir-partenaire), liée depuis l'accueil et le pied de page. */
export const metadata: Metadata = {
  title: "Devenir partenaire",
  description: "Vendez MYCA dans votre boutique : dropshipping ou achat de stock au tarif professionnel.",
  alternates: { canonical: "/devenir-partenaire" },
};

export default function DevenirPartenairePage() {
  return <BecomePartnerView />;
}
