import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthHeading, NewCustomerCard, PartnerCard } from "@/components/account/auth-ui";
import { LoginForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function Form({ searchParams }: PageProps<"/[lang]/customer/account/login">) {
  const sp = await searchParams;
  const notice = first(sp.expired)
    ? "Votre session a expiré, reconnectez-vous."
    : first(sp.reset)
      ? "Votre mot de passe a été modifié. Connectez-vous avec le nouveau."
      : undefined;
  return <LoginForm next={first(sp.next)} notice={notice} />;
}

export default function LoginPage(props: PageProps<"/[lang]/customer/account/login">) {
  return (
    <div className="myca-auth container-site pb-16 md:pb-24">
      <AuthHeading title="Mon compte MYCA" text="Connectez-vous pour suivre vos commandes, vos retours et vos passeports." />
      <div className="mx-auto grid max-w-[1040px] gap-10 md:grid-cols-2 md:gap-12">
        <Suspense fallback={<div className="min-h-[440px] animate-pulse bg-surface-subtle" />}>
          <Form {...props} />
        </Suspense>
        <div className="flex flex-col gap-4">
          <NewCustomerCard />
          <PartnerCard />
        </div>
      </div>
    </div>
  );
}
