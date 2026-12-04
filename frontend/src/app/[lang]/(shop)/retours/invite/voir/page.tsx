import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MagentoError } from "@/lib/magento";
import { getGuestCredentials, getGuestReturn, GUEST_PATH, type RmaDetail } from "@/lib/rma";
import { AccountBanner } from "@/components/account/account-ui";
import { CustomerReturnDetail } from "@/components/rma/rma-detail";
import { CreatedNotice, RequestUnavailable, UpdatedNotice } from "@/components/rma/rma-pages";
import { BackLink, RmaSkeleton } from "@/components/rma/rma-ui";
import { lhref } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Demande de retour", robots: { index: false } };

async function Detail({ searchParams }: PageProps<"/[lang]/retours/invite/voir">) {
  const sp = await searchParams;
  const guest = await getGuestCredentials();
  if (!guest) redirect(await lhref(GUEST_PATH));
  const id = Number(Array.isArray(sp.id) ? sp.id[0] : sp.id) || 0;
  let rma: RmaDetail;
  try {
    rma = await getGuestReturn(guest, id);
  } catch (e) {
    if (e instanceof MagentoError) return <RequestUnavailable message={e.message} back={[GUEST_PATH, "Retour"]} />;
    throw e;
  }
  return (
    <div className="flex flex-col gap-4">
      <BackLink href={GUEST_PATH}>Commande {rma.order_number}</BackLink>
      {sp.nouvelle && <CreatedNotice incrementId={rma.increment_id} />}
      {sp.maj && <UpdatedNotice incrementId={rma.increment_id} />}
      <CustomerReturnDetail rma={rma} scope="guest" />
    </div>
  );
}

export default function GuestReturnViewPage(props: PageProps<"/[lang]/retours/invite/voir">) {
  return (
    <>
      <AccountBanner title="Mes retours & SAV" subtitle="Suivez vos demandes de retour, d’échange et de service après-vente." />
      <Suspense fallback={<RmaSkeleton />}>
        <Detail {...props} />
      </Suspense>
    </>
  );
}
