import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthHeading } from "@/components/account/auth-ui";
import { ResetPasswordForm } from "@/components/account/auth-forms";

/** Lien de l'e-mail « mot de passe oublié » : /customer/account/createPassword/?token=… */
export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function Form({ searchParams }: PageProps<"/customer/account/createPassword">) {
  const sp = await searchParams;
  const token = first(sp.token);
  if (!token) {
    return (
      <p className="rounded-xl border border-line p-6 text-center">
        Ce lien est incomplet.{" "}
        <Link href="/customer/account/forgotpassword" className="font-semibold text-accent-text underline">
          Demander un nouveau lien
        </Link>
      </p>
    );
  }
  return <ResetPasswordForm token={token} email={first(sp.email)} />;
}

export default function CreatePasswordPage(props: PageProps<"/customer/account/createPassword">) {
  return (
    <div className="container-site pb-16">
      <AuthHeading title="Nouveau mot de passe" text="Choisissez un mot de passe sûr, que vous n’utilisez pas ailleurs." />
      <div className="mx-auto max-w-[480px]">
        <Suspense fallback={<div className="min-h-[380px] animate-pulse rounded-xl bg-surface-subtle" />}>
          <Form {...props} />
        </Suspense>
      </div>
    </div>
  );
}
