import type { Metadata } from "next";
import { AuthHeading } from "@/components/account/auth-ui";
import { RegisterForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Créer un compte", robots: { index: false } };

export default function RegisterPage() {
  return (
    <div className="myca-auth container-site pb-16 md:pb-24">
      <AuthHeading title="Créer mon compte" text="Suivez vos commandes, retrouvez vos passeports et commandez plus vite." />
      <div className="mx-auto max-w-[560px]">
        <RegisterForm />
      </div>
    </div>
  );
}
