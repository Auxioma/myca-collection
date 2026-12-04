import type { Metadata } from "next";
import { Suspense } from "react";
import { getProfile } from "@/lib/account";
import { AccountBanner, AccountSkeleton } from "@/components/account/account-ui";
import { EmailForm, PasswordForm, ProfileForm } from "@/components/account/account-forms";

export const metadata: Metadata = { title: "Mon profil", robots: { index: false } };

async function Forms() {
  const p = await getProfile();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <ProfileForm firstname={p.firstname} lastname={p.lastname} />
        <EmailForm email={p.email} />
      </div>
      <PasswordForm />
    </div>
  );
}

export default function EditAccountPage() {
  return (
    <>
      <AccountBanner title="Mon profil" subtitle="Vos informations personnelles et vos identifiants de connexion." />
      <Suspense fallback={<AccountSkeleton />}>
        <Forms />
      </Suspense>
    </>
  );
}
