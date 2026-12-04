import type { Metadata } from "next";
import { Suspense } from "react";
import { MagentoError } from "@/lib/magento";
import { getCustomerReturnForm, orderRef, type RmaForm } from "@/lib/rma";
import { AccountBanner } from "@/components/account/account-ui";
import { RequestForm } from "@/components/rma/rma-forms";
import { RequestUnavailable } from "@/components/rma/rma-pages";
import { BackLink, RmaSkeleton } from "@/components/rma/rma-ui";

export const metadata: Metadata = { title: "Demander un retour", robots: { index: false } };

/** « Demander un retour » d'une commande du client (Myca_Rma::request-form.phtml) : ?commande=<id> ou ?numero=<réf.>. */
async function Request({ searchParams }: PageProps<"/[lang]/retours/demande">) {
  const ref = orderRef(await searchParams);
  let form: RmaForm;
  try {
    form = await getCustomerReturnForm(ref);
  } catch (e) {
    if (e instanceof MagentoError) {
      return <RequestUnavailable message={e.message} back={["/sales/order/history", "Mes commandes"]} />;
    }
    throw e;
  }
  return (
    <div className="flex flex-col gap-4">
      <BackLink href={`/sales/order/view/${encodeURIComponent(form.order_number)}`}>Retour à la commande {form.order_number}</BackLink>
      {form.blocking.length ? <RequestUnavailable reasons={form.blocking} /> : <RequestForm form={form} scope="customer" />}
    </div>
  );
}

export default function ReturnRequestPage(props: PageProps<"/[lang]/retours/demande">) {
  return (
    <>
      <AccountBanner title="Demander un retour" subtitle="Choisissez les articles, le type de demande et le motif." />
      <Suspense fallback={<RmaSkeleton />}>
        <Request {...props} />
      </Suspense>
    </>
  );
}
