import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { AuthHeading } from "@/components/account/auth-ui";
import { ResetPasswordForm } from "@/components/account/auth-forms";

/** Lien de l'e-mail « mot de passe oublié » : /customer/account/createPassword/?token=… */
export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function Form({ searchParams }: PageProps<"/[lang]/customer/account/createPassword">) {
  const sp = await searchParams;
  const token = first(sp.token);
  if (!token) {
    return (
      <p className="bg-surface-subtle p-6 text-center">
        Ce lien est incomplet.{" "}
        <Link href="/customer/account/forgotpassword" className="font-semibold text-fg underline underline-offset-4 hover:text-accent-text">
          Demander un nouveau lien
        </Link>
      </p>
    );
  }
  return <ResetPasswordForm token={token} email={first(sp.email)} />;
}

export default function CreatePasswordPage(props: PageProps<"/[lang]/customer/account/createPassword">) {
  return (
    <div className="myca-auth container-site pb-16 md:pb-24">
      <AuthHeading title="Nouveau mot de passe" text="Choisissez un mot de passe sûr, que vous n’utilisez pas ailleurs." />
      <div className="mx-auto max-w-[480px]">
        <Suspense fallback={<div className="min-h-[380px] animate-pulse bg-surface-subtle" />}>
          <Form {...props} />
        </Suspense>
      </div>
    </div>
  );
}
