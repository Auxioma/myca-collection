import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { OrderForm } from "@/components/partner/dropship/order-form";
import { getOrderForm } from "@/lib/partner-dropship";

export const metadata: Metadata = { title: "Passer une commande", robots: { index: false } };

async function OrderFormLoader() {
  const data = await getOrderForm();
  return <OrderForm data={data} />;
}

function OrderFormSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="h-11 animate-pulse rounded-lg bg-surface-subtle" />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="h-[480px] animate-pulse rounded-lg bg-surface-subtle" />
        <div className="h-72 animate-pulse rounded-lg bg-surface-subtle" />
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <>
      <PartnerBanner
        kicker="PASSER UNE COMMANDE"
        title="Passer une commande"
        subtitle="Composez votre commande parmi les collections MYCA et bénéficiez de vos tarifs partenaires."
      />
      <Suspense fallback={<OrderFormSkeleton />}>
        <OrderFormLoader />
      </Suspense>
    </>
  );
}
