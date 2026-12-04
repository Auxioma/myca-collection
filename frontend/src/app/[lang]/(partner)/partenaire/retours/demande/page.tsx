import type { Metadata } from "next";
import { Suspense } from "react";
import { MagentoError } from "@/lib/magento";
import { getPartnerReturnForm, orderRef, type RmaForm } from "@/lib/rma";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { RequestForm } from "@/components/rma/rma-forms";
import { RequestUnavailable } from "@/components/rma/rma-pages";
import { BackLink, RmaSkeleton } from "@/components/rma/rma-ui";

export const metadata: Metadata = { title: "Nouvelle demande de retour", robots: { index: false } };

/** Nouvelle demande de la boutique pour une de ses commandes (Myca_Rma::request-form.phtml, partner) : ?commande=<id>. */
async function Request({ searchParams }: PageProps<"/[lang]/partenaire/retours/demande">) {
  const ref = orderRef(await searchParams);
  let form: RmaForm;
  try {
    form = await getPartnerReturnForm(ref);
  } catch (e) {
    if (e instanceof MagentoError) return <RequestUnavailable message={e.message} back={["/partenaire/commandes", "Mes commandes"]} />;
    throw e;
  }
  return (
    <div className="flex flex-col gap-4">
      <BackLink href={`/partenaire/commandes?commande=${form.order_id}`}>Retour à la commande {form.order_number}</BackLink>
      {form.blocking.length ? <RequestUnavailable reasons={form.blocking} /> : <RequestForm form={form} scope="partner" />}
    </div>
  );
}

export default function PartnerReturnRequestPage(props: PageProps<"/[lang]/partenaire/retours/demande">) {
  return (
    <>
      <PartnerBanner kicker="RETOURS & SAV" title="Nouvelle demande" subtitle="Retour, échange ou SAV d’un article de votre commande." />
      <Suspense fallback={<RmaSkeleton />}>
        <Request {...props} />
      </Suspense>
    </>
  );
}
