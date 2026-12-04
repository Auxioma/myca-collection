import type { Metadata } from "next";
import { Suspense } from "react";
import { getMyPassports } from "@/lib/passport";
import { AccountBanner, AccountSkeleton } from "@/components/account/account-ui";
import { AddPassport, PassportList } from "@/components/passport/my-passports";

export const metadata: Metadata = { title: "Mes passeports MYCA", robots: { index: false } };

async function MyPassports({ searchParams }: PageProps<"/[lang]/passeport/mes">) {
  const sp = await searchParams;
  const passports = await getMyPassports();
  // Retour du bouton « Ajouter à mes passeports » de la page publique.
  const initial = sp.ajoute
    ? { ok: "Le passeport est enregistré dans « Mes passeports MYCA »." }
    : sp.erreur
      ? { error: "Ce passeport n’a pas pu être enregistré. Vérifiez son numéro sur l’étiquette." }
      : undefined;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <AddPassport initial={initial} />
      <PassportList passports={passports} />
    </div>
  );
}

export default function MyPassportsPage(props: PageProps<"/[lang]/passeport/mes">) {
  return (
    <>
      <AccountBanner title="Mes passeports MYCA" subtitle="Retrouvez le passeport de chacun de vos vêtements : lot, matière, origine et authenticité." />
      <Suspense fallback={<AccountSkeleton />}>
        <MyPassports {...props} />
      </Suspense>
    </>
  );
}
