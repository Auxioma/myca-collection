import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatOrderDate, getCountries, getOrder, type Order } from "@/lib/account";
import { formatPrice, productHref } from "@/lib/catalog";
import { AccountBanner, AccountSkeleton, Card, StatusBadge } from "@/components/account/account-ui";
import { Icon } from "@/components/icon";

type Props = PageProps<"/[lang]/sales/order/view/[number]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params;
  return { title: `Commande n° ${number}`, robots: { index: false } };
}

function AddressBlock({ address, countries }: { address: Order["shipping_address"]; countries: Map<string, string> }) {
  if (!address) return <p className="text-sm text-fg-secondary">—</p>;
  return (
    <address className="text-sm leading-6 not-italic">
      {address.firstname} {address.lastname}
      {address.company && <><br />{address.company}</>}
      {address.street.map((s) => <span key={s}><br />{s}</span>)}
      <br />
      {address.postcode} {address.city}
      <br />
      {countries.get(address.country_code) ?? address.country_code}
      {address.telephone && <><br />Tél. {address.telephone}</>}
    </address>
  );
}

async function OrderDetail({ params }: Props) {
  const { number } = await params;
  const [order, countryList] = await Promise.all([getOrder(decodeURIComponent(number)), getCountries()]);
  if (!order) notFound();
  const countries = new Map(countryList.map((c) => [c.id, c.name]));
  const tracking = order.shipments.flatMap((s) => s.tracking);
  const t = order.total;

  return (
    <>
      <AccountBanner title={`Commande n° ${order.number}`} subtitle={`Passée le ${formatOrderDate(order.order_date)}`} />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/sales/order/history" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent-text hover:underline">
            <Icon name="chevron-left" size={16} />
            Toutes mes commandes
          </Link>
          <Link href={`/retours/demande?numero=${encodeURIComponent(order.number)}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent-text hover:underline">
            <Icon name="rotate-ccw" size={16} />
            Demander un retour
          </Link>
          <span className="ms-auto"><StatusBadge status={order.status} /></span>
        </div>

        <Card title="Articles commandés" icon="box">
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.product_sku} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 text-sm">
                <span className="min-w-0 flex-1">
                  {i.product_url_key ? (
                    <Link href={productHref(i.product_url_key)} className="font-semibold hover:underline">{i.product_name}</Link>
                  ) : (
                    <span className="font-semibold">{i.product_name}</span>
                  )}
                  <span className="block text-xs text-fg-secondary">
                    Réf. {i.product_sku}
                    {i.selected_options.map((o) => ` · ${o.label} : ${o.value}`).join("")}
                  </span>
                </span>
                <span className="text-fg-secondary">{formatPrice(i.product_sale_price)} × {i.quantity_ordered}</span>
                <span className="w-24 text-end font-semibold">
                  {formatPrice({ value: i.product_sale_price.value * i.quantity_ordered, currency: i.product_sale_price.currency })}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 ms-auto flex max-w-xs flex-col gap-1.5 border-t border-line pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-fg-secondary">Sous-total HT</dt><dd>{formatPrice(t.subtotal)}</dd></div>
            {t.discounts.map((d) => (
              <div key={d.label} className="flex justify-between"><dt className="text-fg-secondary">{d.label}</dt><dd>−{formatPrice(d.amount)}</dd></div>
            ))}
            <div className="flex justify-between"><dt className="text-fg-secondary">Livraison</dt><dd>{formatPrice(t.total_shipping)}</dd></div>
            <div className="flex justify-between"><dt className="text-fg-secondary">TVA</dt><dd>{formatPrice(t.total_tax)}</dd></div>
            <div className="flex justify-between border-t border-line pt-1.5 text-base font-bold"><dt>Total TTC</dt><dd>{formatPrice(t.grand_total)}</dd></div>
          </dl>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card title="Adresse de livraison" icon="map-pin"><AddressBlock address={order.shipping_address} countries={countries} /></Card>
          <Card title="Mode de livraison" icon="truck">
            <p className="text-sm">{order.shipping_method ?? "—"}</p>
            {tracking.map((tr) => (
              <p key={tr.number} className="mt-2 text-sm">{tr.title} : <strong>{tr.number}</strong></p>
            ))}
          </Card>
          <Card title="Adresse de facturation" icon="file"><AddressBlock address={order.billing_address} countries={countries} /></Card>
          <Card title="Paiement" icon="card"><p className="text-sm">{order.payment_methods.map((p) => p.name).join(", ") || "—"}</p></Card>
        </div>
      </div>
    </>
  );
}

export default function OrderViewPage(props: Props) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <OrderDetail {...props} />
    </Suspense>
  );
}
