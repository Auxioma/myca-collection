import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { forgetGuestOrder } from "@/app/actions/rma";
import { MagentoError } from "@/lib/magento";
import { getGuestCredentials, getGuestReturns, type RmaRow } from "@/lib/rma";
import { AccountBanner } from "@/components/account/account-ui";
import { GuestLookupForm } from "@/components/rma/guest-lookup";
import { RmaIcon } from "@/components/rma/rma-icon";
import { btnPrimary, btnSecondary, card, CardTitle, RmaSkeleton, RmaTable } from "@/components/rma/rma-ui";

export const metadata: Metadata = { title: "Retours & SAV", robots: { index: false } };

/**
 * Retours d'une commande passée sans compte. Hyvä : la commande est retrouvée par « Suivre ma commande »
 * (sales/guest/form) puis /retours/demande et /retours/voir ; ici les mêmes écrans sous /retours/invite.
 */
async function GuestReturns() {
  const guest = await getGuestCredentials();
  let rows: RmaRow[] | null = null;
  if (guest) {
    try {
      rows = await getGuestReturns(guest);
    } catch (e) {
      if (!(e instanceof MagentoError)) throw e;
    }
  }

  if (!guest || rows === null) {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className={`${card} p-4 md:p-5`} aria-labelledby="myca-rma-guest">
          <CardTitle id="myca-rma-guest" icon="search">Retrouver ma commande</CardTitle>
          <p className="mb-4 text-[13px] leading-[18px] text-fg-secondary">
            Connectez-vous, ou retrouvez votre commande avec sa référence, pour demander un retour.
          </p>
          <GuestLookupForm />
        </section>
        <section className={`${card} flex flex-col items-start gap-3 p-4 md:p-5`} aria-labelledby="myca-rma-login">
          <CardTitle id="myca-rma-login" icon="user" className="mb-0">Vous avez un compte ?</CardTitle>
          <p className="text-[13px] leading-[18px] text-fg-secondary">Retrouvez toutes vos demandes dans « Mes retours & SAV ».</p>
          <Link href="/customer/account/login?next=%2Fretours" className={btnSecondary}>Me connecter</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <section className={`${card} p-4`} aria-labelledby="myca-rma-list">
        <CardTitle id="myca-rma-list" icon="refresh">Commande {guest.order_number}</CardTitle>
        {rows.length ? (
          <RmaTable rows={rows} variant="customer" hrefFor={(r) => `/retours/invite/voir?id=${r.id}`} />
        ) : (
          <p className="text-[13px] leading-[18px] text-fg-secondary">Vous n’avez aucune demande de retour.</p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/retours/invite/demande" className={btnPrimary}>
            <RmaIcon name="refresh" size={16} />
            Demander un retour
          </Link>
          <form action={forgetGuestOrder}>
            <button type="submit" className={btnSecondary}>Changer de commande</button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default function GuestReturnsPage() {
  return (
    <>
      <AccountBanner title="Mes retours & SAV" subtitle="Suivez vos demandes de retour, d’échange et de service après-vente." />
      <Suspense fallback={<RmaSkeleton />}>
        <GuestReturns />
      </Suspense>
    </>
  );
}
