"use client";

import Link from "@/components/i18n/link";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { lookupGuestOrder, type GuestOrder, type GuestOrderState } from "@/app/actions/guest-order";
import { formatPrice, productHref } from "@/components/checkout/format";
import { Icon } from "@/components/icon";

const field =
  "min-h-12 w-full border border-line-strong bg-white px-3.5 text-[15px] text-fg placeholder:text-fg-muted transition-colors duration-150 hover:border-fg-secondary focus-visible:border-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy-900";
const label = "mb-2 block text-[12px] font-semibold tracking-[0.08em] text-fg uppercase";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
      <Icon name="search" size={16} />
      {pending ? "Recherche…" : "Suivre ma commande"}
    </button>
  );
}

/** Date Magento (« 2026-12-04 10:12:00 », UTC) affichée en français. */
function orderDate(value: string) {
  const d = new Date(/^\d{4}-\d{2}-\d{2} /.test(value) ? `${value.replace(" ", "T")}Z` : value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

type Address = GuestOrder["shipping_address"];

function AddressBlock({ a, countries }: { a: Address; countries: Record<string, string> }) {
  if (!a) return <p className="text-sm text-fg-secondary">—</p>;
  return (
    <address className="text-sm leading-6 text-fg not-italic">
      {a.firstname} {a.lastname}
      {a.company && <><br />{a.company}</>}
      {a.street.filter(Boolean).map((s) => <span key={s}><br />{s}</span>)}
      <br />
      {a.postcode} {a.city}
      <br />
      {countries[a.country_code] ?? a.country_code}
    </address>
  );
}

/** Détail d'une commande retrouvée : statut, articles, totaux, livraison et suivi, facturation, paiement. */
function OrderResult({ order, countries }: { order: GuestOrder; countries: Record<string, string> }) {
  const tracking = order.shipments.flatMap((s) => s.tracking);
  const t = order.total;
  return (
    <article aria-labelledby="guest-order-title" className="border-t border-navy-900 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="type-overline text-accent-text">Commande retrouvée</p>
          <h2 id="guest-order-title" className="type-display-m mt-2">Commande n° {order.number}</h2>
          <p className="type-small mt-1 text-fg-secondary">Passée le {orderDate(order.order_date)}</p>
        </div>
        <p className="flex items-center gap-2 border border-navy-900 px-3 py-1.5 text-[12px] font-semibold tracking-[0.08em] uppercase">
          <span className="sr-only">Statut : </span>
          {order.status}
        </p>
      </div>

      <section aria-labelledby="guest-order-items" className="mt-8">
        <h3 id="guest-order-items" className="type-overline text-fg-muted">Articles commandés</h3>
        <ul className="mt-3 border-t border-line">
          {order.items.map((i) => (
            <li key={`${i.product_sku}-${i.selected_options.map((o) => o.value).join("-")}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-line py-3.5 text-sm">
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
              <span className="text-fg-secondary tabular-nums">{formatPrice(i.product_sale_price)} × {i.quantity_ordered}</span>
              <span className="w-24 text-end font-semibold tabular-nums">
                {formatPrice({ value: i.product_sale_price.value * i.quantity_ordered, currency: i.product_sale_price.currency })}
              </span>
            </li>
          ))}
        </ul>
        <dl className="ms-auto mt-4 flex max-w-xs flex-col gap-1.5 text-sm tabular-nums">
          <div className="flex justify-between"><dt className="text-fg-secondary">Sous-total HT</dt><dd>{formatPrice(t.subtotal)}</dd></div>
          {t.discounts.map((d) => (
            <div key={d.label} className="flex justify-between"><dt className="text-fg-secondary">{d.label}</dt><dd>−{formatPrice(d.amount)}</dd></div>
          ))}
          <div className="flex justify-between"><dt className="text-fg-secondary">Livraison</dt><dd>{formatPrice(t.total_shipping)}</dd></div>
          <div className="flex justify-between"><dt className="text-fg-secondary">TVA</dt><dd>{formatPrice(t.total_tax)}</dd></div>
          <div className="mt-1 flex justify-between border-t border-navy-900 pt-2.5 text-base font-semibold"><dt>Total TTC</dt><dd>{formatPrice(t.grand_total)}</dd></div>
        </dl>
      </section>

      <div className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 xl:grid-cols-4">
        <section>
          <h3 className="type-overline text-fg-muted">Livraison</h3>
          <div className="mt-3"><AddressBlock a={order.shipping_address} countries={countries} /></div>
        </section>
        <section>
          <h3 className="type-overline text-fg-muted">Mode de livraison & suivi</h3>
          <p className="mt-3 text-sm">{order.shipping_method ?? "—"}</p>
          {tracking.length ? (
            tracking.map((tr) => (
              <p key={tr.number} className="mt-2 text-sm">{tr.title} : <strong className="font-semibold">{tr.number}</strong></p>
            ))
          ) : (
            <p className="mt-2 text-sm text-fg-secondary">Le numéro de suivi apparaîtra ici dès l’expédition du colis.</p>
          )}
        </section>
        <section>
          <h3 className="type-overline text-fg-muted">Facturation</h3>
          <div className="mt-3"><AddressBlock a={order.billing_address} countries={countries} /></div>
        </section>
        <section>
          <h3 className="type-overline text-fg-muted">Paiement</h3>
          <p className="mt-3 text-sm">{order.payment_methods.map((p) => p.name).join(", ") || "—"}</p>
        </section>
      </div>

      <p className="type-small mt-10 text-fg-secondary">
        Une question sur cette commande ?{" "}
        <Link href="/contact" className="font-semibold text-fg underline underline-offset-4">Contactez le service client</Link>{" "}
        en rappelant le numéro {order.number}.
      </p>
    </article>
  );
}

/** Formulaire « Suivi de commande » sans compte, puis le détail de la commande retrouvée. */
export function GuestOrderLookup({ countries }: { countries: Record<string, string> }) {
  const [state, action] = useActionState<GuestOrderState, FormData>(lookupGuestOrder, undefined);
  const v = state?.values;
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state?.order) resultRef.current?.focus();
  }, [state]);

  return (
    <div className="flex flex-col gap-12">
      <form action={action} className="flex max-w-2xl flex-col gap-6">
        <p className="type-small text-fg-muted">Les trois champs sont obligatoires. Ils figurent dans l’e-mail de confirmation de commande.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="guest-order-number" className={label}>N° de commande *</label>
            <input id="guest-order-number" name="number" type="text" required autoComplete="off" placeholder="Ex. : 000000123" defaultValue={v?.number} className={field} />
          </div>
          <div>
            <label htmlFor="guest-order-email" className={label}>Adresse e-mail *</label>
            <input id="guest-order-email" name="email" type="email" required autoComplete="email" inputMode="email" defaultValue={v?.email} className={field} />
          </div>
          <div>
            <label htmlFor="guest-order-lastname" className={label}>Nom de famille *</label>
            <input id="guest-order-lastname" name="lastname" type="text" required autoComplete="family-name" defaultValue={v?.lastname} className={field} />
            <p className="mt-1.5 text-xs text-fg-muted">Tel que saisi dans l’adresse de facturation.</p>
          </div>
        </div>

        {state?.error && (
          <p id="guest-order-error" role="alert" className="flex items-start gap-2 bg-danger-bg px-3.5 py-3 text-sm text-danger">
            <Icon name="alert-circle" size={18} className="mt-px shrink-0" />
            <span>
              {state.error}
              {state.needsLogin && (
                <>
                  {" "}
                  <Link href="/customer/account/login?next=%2Fsales%2Forder%2Fhistory" className="font-semibold underline underline-offset-4">Se connecter</Link>
                </>
              )}
            </span>
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Submit />
          <Link href="/customer/account/login?next=%2Fsales%2Forder%2Fhistory" className="btn-link text-fg">
            <span>Vous avez un compte ? Se connecter</span>
          </Link>
        </div>
      </form>

      {state?.order && (
        <div ref={resultRef} tabIndex={-1} className="outline-none">
          <OrderResult key={state.order.number} order={state.order} countries={countries} />
        </div>
      )}
    </div>
  );
}
