import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MagentoError } from "@/lib/magento";
import { getGuestCredentials, getGuestReturnForm, GUEST_PATH, type RmaForm } from "@/lib/rma";
import { AccountBanner } from "@/components/account/account-ui";
import { RequestForm } from "@/components/rma/rma-forms";
import { RequestUnavailable } from "@/components/rma/rma-pages";
import { BackLink, RmaSkeleton } from "@/components/rma/rma-ui";
import { lhref } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Demander un retour", robots: { index: false } };

async function Request() {
  const guest = await getGuestCredentials();
  if (!guest) redirect(await lhref(GUEST_PATH));
  let form: RmaForm;
  try {
    form = await getGuestReturnForm(guest);
  } catch (e) {
    if (e instanceof MagentoError) return <RequestUnavailable message={e.message} back={[GUEST_PATH, "Retour"]} />;
    throw e;
  }
  return (
    <div className="flex flex-col gap-4">
      <BackLink href={GUEST_PATH}>Retour à la commande {form.order_number}</BackLink>
      {form.blocking.length ? <RequestUnavailable reasons={form.blocking} /> : <RequestForm form={form} scope="guest" />}
    </div>
  );
}

export default function GuestReturnRequestPage() {
  return (
    <>
      <AccountBanner title="Demander un retour" subtitle="Choisissez les articles, le type de demande et le motif." />
      <Suspense fallback={<RmaSkeleton />}>
        <Request />
      </Suspense>
    </>
  );
}
