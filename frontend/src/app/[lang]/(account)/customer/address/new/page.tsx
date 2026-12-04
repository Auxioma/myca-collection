import type { Metadata } from "next";
import { getCountries } from "@/lib/account";
import { AccountBanner } from "@/components/account/account-ui";
import { AddressForm } from "@/components/account/account-forms";

export const metadata: Metadata = { title: "Nouvelle adresse", robots: { index: false } };

export default async function NewAddressPage() {
  const countries = await getCountries();
  return (
    <>
      <AccountBanner title="Nouvelle adresse" />
      <div className="max-w-3xl"><AddressForm countries={countries} /></div>
    </>
  );
}
