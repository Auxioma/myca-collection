import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getAddresses, getCountries, type Address } from "@/lib/account";
import { deleteAddress } from "@/app/actions/account";
import { AccountBanner, AccountSkeleton, EmptyState } from "@/components/account/account-ui";
import { FormMessage } from "@/components/account/form-ui";
import { Icon } from "@/components/icon";

export const metadata: Metadata = { title: "Mes adresses", robots: { index: false } };

function AddressCard({ a, country }: { a: Address; country: string }) {
  const tags = [a.default_shipping && "Livraison par défaut", a.default_billing && "Facturation par défaut"].filter(Boolean);
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-line bg-white p-4 shadow-card">
      {tags.length > 0 && (
        <p className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={String(t)} className="rounded-pill bg-info-bg px-2.5 py-0.5 text-xs font-semibold text-info">{t}</span>
          ))}
        </p>
      )}
      <address className="text-sm leading-6 not-italic">
        <strong>{a.firstname} {a.lastname}</strong>
        {a.company && <><br />{a.company}</>}
        {a.street.map((s) => <span key={s}><br />{s}</span>)}
        <br />{a.postcode} {a.city}
        <br />{country}
        {a.telephone && <><br />Tél. {a.telephone}</>}
      </address>
      <div className="mt-auto flex flex-wrap gap-2">
        <Link href={`/customer/address/edit/${a.id}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line-strong px-4 text-sm font-semibold hover:border-fg">
          <Icon name="edit" size={16} /> Modifier
        </Link>
        {!a.default_shipping && !a.default_billing && (
          <form action={deleteAddress}>
            <input type="hidden" name="id" value={a.id} />
            <button type="submit" className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-danger hover:bg-danger-bg">
              <Icon name="trash" size={16} /> Supprimer
            </button>
          </form>
        )}
      </div>
    </li>
  );
}

async function Addresses({ searchParams }: PageProps<"/[lang]/customer/address">) {
  const [sp, addresses, countries] = await Promise.all([searchParams, getAddresses(), getCountries()]);
  const names = new Map(countries.map((c) => [c.id, c.name]));
  return (
    <div className="flex flex-col gap-4">
      {sp.saved && <FormMessage ok="L’adresse a été enregistrée." />}
      {addresses.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {addresses.map((a) => <AddressCard key={a.id} a={a} country={names.get(a.country_code) ?? a.country_code} />)}
        </ul>
      ) : (
        <EmptyState icon="map-pin" title="Aucune adresse enregistrée." text="Ajoutez une adresse pour commander plus vite." />
      )}
      <Link href="/customer/address/new" className="inline-flex min-h-11 items-center gap-2 self-start rounded-md bg-accent px-5 text-sm font-semibold text-on-accent hover:brightness-90">
        <Icon name="plus" size={16} /> Ajouter une adresse
      </Link>
    </div>
  );
}

export default function AddressesPage(props: PageProps<"/[lang]/customer/address">) {
  return (
    <>
      <AccountBanner title="Mes adresses" subtitle="Vos adresses de livraison et de facturation." />
      <Suspense fallback={<AccountSkeleton />}>
        <Addresses {...props} />
      </Suspense>
    </>
  );
}
