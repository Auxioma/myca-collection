import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/account/auth-ui";

export const metadata: Metadata = { title: "Déconnexion", robots: { index: false } };

export default function LogoutSuccessPage() {
  return (
    <div className="container-site pb-16">
      <AuthHeading title="À bientôt !" text="Vous êtes déconnecté de votre compte MYCA." />
      <div className="flex flex-wrap justify-center gap-2">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold text-on-accent">
          Retour à l’accueil
        </Link>
        <Link href="/customer/account/login" className="inline-flex min-h-11 items-center rounded-md border border-line-strong px-5 text-sm font-semibold">
          Se reconnecter
        </Link>
      </div>
    </div>
  );
}
