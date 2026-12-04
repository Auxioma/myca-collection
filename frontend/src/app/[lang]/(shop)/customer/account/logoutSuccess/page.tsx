import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { AuthHeading } from "@/components/account/auth-ui";

export const metadata: Metadata = { title: "Déconnexion", robots: { index: false } };

export default function LogoutSuccessPage() {
  return (
    <div className="myca-auth container-site pb-16 md:pb-24">
      <AuthHeading title="À bientôt !" text="Vous êtes déconnecté de votre compte MYCA." />
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-accent">
          Retour à l’accueil
        </Link>
        <Link href="/customer/account/login" className="btn btn-outline">
          Se reconnecter
        </Link>
      </div>
    </div>
  );
}
