import type { Metadata } from "next";
import { Suspense } from "react";
import { getProfile } from "@/lib/account";
import { AccountBanner, AccountSkeleton } from "@/components/account/account-ui";
import { NewsletterForm } from "@/components/account/account-forms";

export const metadata: Metadata = { title: "Mes paramètres", robots: { index: false } };

async function Settings() {
  const p = await getProfile();
  return (
    <div className="max-w-2xl">
      <NewsletterForm subscribed={p.is_subscribed} />
    </div>
  );
}

export default function NewsletterPage() {
  return (
    <>
      <AccountBanner title="Mes paramètres" subtitle="Choisissez les communications que vous recevez." />
      <Suspense fallback={<AccountSkeleton />}>
        <Settings />
      </Suspense>
    </>
  );
}
