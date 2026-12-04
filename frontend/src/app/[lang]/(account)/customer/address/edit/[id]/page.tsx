import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAddresses, getCountries } from "@/lib/account";
import { AccountBanner, AccountSkeleton } from "@/components/account/account-ui";
import { AddressForm } from "@/components/account/account-forms";

export const metadata: Metadata = { title: "Modifier l’adresse", robots: { index: false } };

async function Edit({ params }: PageProps<"/[lang]/customer/address/edit/[id]">) {
  const { id } = await params;
  const [addresses, countries] = await Promise.all([getAddresses(), getCountries()]);
  const address = addresses.find((a) => String(a.id) === id);
  if (!address) notFound();
  return <AddressForm address={address} countries={countries} />;
}

export default function EditAddressPage(props: PageProps<"/[lang]/customer/address/edit/[id]">) {
  return (
    <>
      <AccountBanner title="Modifier l’adresse" />
      <div className="max-w-3xl">
        <Suspense fallback={<AccountSkeleton />}>
          <Edit {...props} />
        </Suspense>
      </div>
    </>
  );
}
