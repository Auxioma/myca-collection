import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatOrderDate, getDashboard } from "@/lib/account";
import { formatPrice, productHref } from "@/lib/catalog";
import { AccountBanner, AccountSkeleton, Card, StatusBadge } from "@/components/account/account-ui";
import { Icon, type IconName } from "@/components/icon";
import { FormMessage } from "@/components/account/form-ui";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

const ADVANTAGES: [IconName, string, string][] = [
  ["percent", "Remises", "exclusives"],
  ["truck", "Point relais offert", "dès 100 € TTC*"],
  ["rotate-ccw", "Rétractation", "14 jours"],
  ["headset", "Service client", "dédié"],
];

async function Dashboard() {
  const c = await getDashboard();
  const orders = c.orders.items;
  const inProgress = orders.filter((o) => /attente|traitement|pending|processing/i.test(o.status)).length;
  const wishlist = c.wishlists[0];
  const last = orders[0];
  const kpis: [IconName, string, string, string, string][] = [
    ["box", "Mes commandes", String(c.orders.total_count), `${inProgress} en cours`, "/sales/order/history"],
    ["heart", "Mes favoris", String(wishlist?.items_count ?? 0), "articles", "/wishlist"],
    ["star", "Mes avis & notes", String(c.reviews.items.length), "avis déposés", "/review/customer"],
    ["user", "Mon profil", `${c.firstname} ${c.lastname}`, "mes informations", "/customer/account/edit"],
  ];

  return (
    <>
      <AccountBanner subtitle={`Bonjour ${c.firstname}, retrouvez ici vos commandes, favoris et informations.`} />
      <div className="flex flex-col gap-4">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Indicateurs">
          {kpis.map(([icon, label, value, hint, href]) => (
            <li key={label}>
              <Link href={href} className="flex h-full items-center gap-3 rounded-lg border border-line bg-white p-4 shadow-card hover:shadow-md">
                <Icon name={icon} size={26} className="shrink-0 text-icon-kpi" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs font-semibold text-fg-secondary">{label}</span>
                  <span className="text-lg leading-6 font-bold break-words sm:text-[22px] sm:leading-7">{value}</span>
                  <span className="text-xs text-fg-muted">{hint}</span>
                </span>
                <Icon name="chevron-right" size={16} className="hidden shrink-0 text-fg-secondary sm:block" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Ma dernière commande" icon="box" className="lg:col-span-2">
            {last ? (
              <Link href={`/sales/order/view/${last.number}`} className="flex items-center gap-3 rounded-md py-2 hover:bg-surface-subtle">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold">{last.items[0]?.product_name}</span>
                  <span className="text-xs text-fg-secondary">
                    Commande n° {last.number} · le {formatOrderDate(last.order_date)} · {formatPrice(last.total.grand_total)}
                  </span>
                </span>
                <StatusBadge status={last.status} />
              </Link>
            ) : (
              <p className="text-sm text-fg-secondary">Vous n’avez pas encore passé de commande.</p>
            )}
          </Card>
          <section className="flex flex-col items-start gap-3 rounded-lg bg-hero p-4 text-white">
            <h2 className="font-display text-xl leading-7 font-semibold">Découvrez nos collections MYCA</h2>
            <Link href="/collections" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:brightness-90">
              <Icon name="arrow-right" size={16} />
              Voir le catalogue
            </Link>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <Card title="Mes commandes récentes" icon="file">
            {orders.length ? (
              <ul className="divide-y divide-line">
                {orders.slice(0, 4).map((o) => (
                  <li key={o.number}>
                    <Link href={`/sales/order/view/${o.number}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm hover:bg-surface-subtle">
                      <span className="font-semibold">n° {o.number}</span>
                      <span className="text-fg-secondary">{formatOrderDate(o.order_date)}</span>
                      <span className="ms-auto font-semibold">{formatPrice(o.total.grand_total)}</span>
                      <StatusBadge status={o.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fg-secondary">Aucune commande pour l’instant.</p>
            )}
          </Card>
          <Card
            title={<>Mes favoris <span className="text-xs font-normal text-fg-secondary">({wishlist?.items_count ?? 0})</span></>}
            icon="heart"
            aside={<Link href="/wishlist" className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text hover:underline">Tout voir <Icon name="arrow-right" size={14} /></Link>}
          >
            {wishlist?.items_v2.items.length ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {wishlist.items_v2.items.map(({ id, product }) => (
                  <li key={id}>
                    <Link href={productHref(product.url_key)} className="flex h-full flex-col gap-1 rounded-lg border border-line p-3 hover:shadow-card">
                      {product.small_image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.small_image.url} alt="" className="mx-auto h-20 w-auto object-contain" loading="lazy" />
                      )}
                      <span className="text-xs font-semibold">{product.name}</span>
                      <span className="text-xs font-semibold">{formatPrice(product.price_range.minimum_price.final_price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fg-secondary">Ajoutez des articles à vos favoris avec le cœur des fiches produits.</p>
            )}
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card title="Mes avantages" icon="crown">
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {ADVANTAGES.map(([icon, title, text]) => (
                <li key={title} className="flex flex-col items-center gap-1.5 rounded-lg border border-line px-2.5 py-3.5 text-center">
                  <Icon name={icon} size={26} className="text-icon-kpi" />
                  <span className="text-sm font-semibold">{title}</span>
                  <span className="text-xs text-fg-muted">{text}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Mon profil" icon="user">
            <p className="text-sm font-semibold">{c.firstname} {c.lastname}</p>
            <p className="text-xs break-all text-fg-secondary">{c.email}</p>
            <Link href="/customer/account/edit" className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-accent text-sm font-semibold text-accent-text hover:bg-red-50">
              <Icon name="edit" size={16} />
              Modifier mon profil
            </Link>
          </Card>
        </div>

        <p className="rounded-md bg-warning-bg px-3 py-2.5 text-xs text-warning">
          *Point relais offert dès 100 € TTC de produits éligibles après remise, uniquement vers les destinations desservies.
        </p>
      </div>
    </>
  );
}

async function PartnerRefused({ searchParams }: PageProps<"/customer/account">) {
  const sp = await searchParams;
  if (sp.partenaire !== "refuse") return null;
  return (
    <div className="mb-4">
      <FormMessage error="L’espace partenaire est réservé aux boutiques partenaires MYCA dont le compte est actif. Contactez le service partenaires si besoin." />
    </div>
  );
}

export default function AccountPage(props: PageProps<"/customer/account">) {
  return (
    <>
      <Suspense fallback={null}>
        <PartnerRefused {...props} />
      </Suspense>
      <Suspense fallback={<AccountSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}
