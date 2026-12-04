import type { Metadata } from "next";
import { Suspense } from "react";
import { MagentoError } from "@/lib/magento";
import { getCustomerReturn, type RmaDetail } from "@/lib/rma";
import { AccountBanner } from "@/components/account/account-ui";
import { CustomerReturnDetail } from "@/components/rma/rma-detail";
import { CreatedNotice, RequestUnavailable, UpdatedNotice } from "@/components/rma/rma-pages";
import { BackLink, RmaSkeleton } from "@/components/rma/rma-ui";

export const metadata: Metadata = { title: "Demande de retour", robots: { index: false } };

/** Détail d'une demande du client (Myca_Rma::customer/view.phtml) : /retours/voir?id=<id>. */
async function Detail({ searchParams }: PageProps<"/[lang]/retours/voir">) {
  const sp = await searchParams;
  const id = Number(Array.isArray(sp.id) ? sp.id[0] : sp.id) || 0;
  let rma: RmaDetail;
  try {
    rma = await getCustomerReturn(id);
  } catch (e) {
    if (e instanceof MagentoError) return <RequestUnavailable message={e.message} back={["/retours", "Mes retours & SAV"]} />;
    throw e;
  }
  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/retours">Mes retours & SAV</BackLink>
      {sp.nouvelle && <CreatedNotice incrementId={rma.increment_id} />}
      {sp.maj && <UpdatedNotice incrementId={rma.increment_id} />}
      <CustomerReturnDetail rma={rma} scope="customer" />
    </div>
  );
}

export default function ReturnViewPage(props: PageProps<"/[lang]/retours/voir">) {
  return (
    <>
      <AccountBanner title="Mes retours & SAV" subtitle="Suivez vos demandes de retour, d’échange et de service après-vente." />
      <Suspense fallback={<RmaSkeleton />}>
        <Detail {...props} />
      </Suspense>
    </>
  );
}
