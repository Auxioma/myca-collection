import type { Metadata } from "next";
import { AuthHeading } from "@/components/account/auth-ui";
import { ForgotPasswordForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <div className="myca-auth container-site pb-16 md:pb-24">
      <AuthHeading title="Mot de passe oublié" text="Nous vous envoyons un lien pour choisir un nouveau mot de passe." />
      <div className="mx-auto max-w-[480px]">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
