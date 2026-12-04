import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getCustomerReturns } from "@/lib/rma";
import { AccountBanner } from "@/components/account/account-ui";
import { CardTitle, card, RmaSkeleton, RmaTable } from "@/components/rma/rma-ui";

export const metadata: Metadata = { title: "Mes retours & SAV", robots: { index: false } };

/** « Mes retours & SAV » (Myca_Rma::customer/list.phtml) : demandes des achats MYCA en ligne du client. */
async function Returns() {
  const rows = await getCustomerReturns();
  return (
    <section className={`${card} p-4`} aria-labelledby="myca-rma-list">
      <CardTitle id="myca-rma-list" icon="refresh">Mes demandes de retour et SAV</CardTitle>
      {rows.length ? (
        <RmaTable rows={rows} variant="customer" hrefFor={(r) => `/retours/voir?id=${r.id}`} />
      ) : (
        <p className="text-[13px] leading-[18px] text-fg-secondary">Vous n’avez aucune demande de retour.</p>
      )}
      <p className="mt-4 text-xs leading-4 text-fg-secondary">
        Pour retourner un article, ouvrez la commande concernée dans « Mes commandes », puis choisissez « Demander un retour ».{" "}
        <Link href="/sales/order/history" className="font-semibold text-fg underline">Mes commandes</Link>
      </p>
    </section>
  );
}

export default function ReturnsPage() {
  return (
    <>
      <AccountBanner title="Mes retours & SAV" subtitle="Suivez vos demandes de retour, d’échange et de service après-vente." />
      <Suspense fallback={<RmaSkeleton />}>
        <Returns />
      </Suspense>
    </>
  );
}
