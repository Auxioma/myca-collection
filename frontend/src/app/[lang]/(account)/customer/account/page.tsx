import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { formatIsoDate, getAccountOverview, getDashboard, type AccountOrder } from "@/lib/account";
import { formatPrice, productHref } from "@/lib/catalog";
import { AccountBanner, AccountSkeleton, Card, OrderSteps, ToneBadge } from "@/components/account/account-ui";
import { Icon, type IconName } from "@/components/icon";
import { FormMessage } from "@/components/account/form-ui";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

const ADVANTAGES: [IconName, string, string][] = [
  ["percent", "Remises", "exclusives"],
  ["truck", "Point relais offert", "dès 100 € TTC*"],
  ["refresh", "Rétractation", "14 jours"],
  ["headset", "Service client", "dédié"],
];

async function Dashboard() {
  const [c, overview] = await Promise.all([getDashboard(), getAccountOverview()]);
  const wishlist = c.wishlists[0];
  const last = overview.last_order;
  const recent = overview.recent_orders;
  const kpis: [IconName, string, string, string, string][] = [
    ["box", "Mes commandes", String(overview.orders_count), `${overview.orders_in_progress} en cours`, "/sales/order/history"],
    ["heart", "Mes favoris", String(wishlist?.items_count ?? 0), "articles", "/wishlist"],
    ["star", "Mes avis & notes", String(c.reviews.items.length), "avis déposés", "/review/customer"],
    ["user", "Mon statut", overview.group_label, "remises & offres", "/customer/account/edit"],
  ];

  return (
    <>
      <AccountBanner
        title="Bienvenue dans votre Espace Client MYCA"
        subtitle="Suivez vos commandes, gérez votre compte et découvrez nos nouvelles collections."
      />
      <div className="flex flex-col gap-4">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Indicateurs">
          {kpis.map(([icon, label, value, hint, href]) => (
            <li key={label}>
              <Link href={href} className="flex h-full items-center gap-3 rounded-lg border border-line bg-surface p-4 shadow-card hover:shadow-md">
                <Icon name={icon} size={26} className="shrink-0 text-icon-kpi" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs font-semibold text-fg-secondary">{label}</span>
                  <span className="text-lg leading-6 font-bold break-words text-fg sm:text-[22px] sm:leading-7">{value}</span>
                  <span className="text-xs text-fg-muted">{hint}</span>
                </span>
                <Icon name="chevron-right" size={16} className="hidden shrink-0 text-fg-secondary sm:block" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Ma dernière commande" icon="box">
            {last ? (
              <Link href={`/sales/order/view/${last.number}`} className="flex items-center gap-3 rounded-md py-2 hover:bg-surface-subtle">
                <OrderThumb src={last.image_url} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] leading-[18px] font-semibold text-fg">{last.product_name}</span>
                  <span className="text-xs text-fg-secondary">
                    Commande n° {last.number} · le {formatIsoDate(last.date, "medium")}
                  </span>
                </span>
                <ToneBadge label={last.status.label} tone={last.status.tone} />
              </Link>
            ) : (
              <p className="text-[13px] text-fg-secondary">Vous n’avez pas encore passé de commande.</p>
            )}
          </Card>
          <Card title="Suivi de ma commande" icon="check-circle">
            {last ? (
              <OrderSteps number={last.number} steps={last.steps} />
            ) : (
              <p className="text-[13px] text-fg-secondary">Le suivi apparaîtra ici après votre première commande.</p>
            )}
          </Card>
          <section className="flex flex-col items-start justify-center gap-3 rounded-lg bg-hero p-4 text-white">
            <h2 className="font-display text-xl leading-7 font-semibold md:text-2xl md:leading-[30px]">Découvrez nos collections MYCA</h2>
            <Link href="/collections" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:brightness-95">
              <Icon name="arrow-right" size={16} />
              Voir le catalogue
            </Link>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <Card title={<>Mes commandes <span className="text-xs font-normal text-fg-secondary">(30 derniers jours)</span></>} icon="file">
            {recent.length ? (
              <OrdersTable orders={recent} />
            ) : (
              <p className="text-[13px] text-fg-secondary">Aucune commande ces 30 derniers jours.</p>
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
                      <span className="text-[13px] leading-[18px] font-semibold text-fg">{product.name}</span>
                      <span className="text-[13px] leading-[18px] font-semibold text-fg">{formatPrice(product.price_range.minimum_price.final_price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-fg-secondary">Ajoutez des articles à vos favoris avec le cœur des fiches produits.</p>
            )}
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card title="Mes avantages" icon="crown">
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {ADVANTAGES.map(([icon, title, text]) => (
                <li key={title} className="flex flex-col items-center gap-1.5 rounded-lg border border-line px-2.5 py-3.5 text-center">
                  <Icon name={icon} size={26} className="text-icon-kpi" />
                  <span className="text-[13px] leading-[18px] font-semibold text-fg">{title}</span>
                  <span className="text-xs text-fg-muted">{text}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Mon profil" icon="user" className="flex flex-col gap-2">
            <p className="text-[13px] leading-[18px] font-semibold text-fg">{c.firstname} {c.lastname}</p>
            <p className="text-xs break-all text-fg-secondary">{c.email}</p>
            <Link href="/customer/account/edit" className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-accent text-sm font-semibold text-accent-text hover:bg-surface-subtle">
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

/** Vignette du premier article ; sans image, pastille neutre (le gabarit Hyvä affiche l'image par défaut). */
function OrderThumb({ src }: { src: string | null }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="size-10 shrink-0 object-contain" width={40} height={40} loading="lazy" />
  ) : (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-subtle text-fg-muted" aria-hidden="true">
      <Icon name="shirt" size={20} />
    </span>
  );
}

/**
 * Tableau des commandes (Hyvä Magento_Sales::order/myca-orders-table.phtml) : n°, date, articles (≥ 1536 px),
 * montant, statut, Voir/Suivre. En mobile, une commande = une carte (jamais de défilement horizontal).
 */
function OrdersTable({ orders }: { orders: AccountOrder[] }) {
  const th = "px-2.5 py-2 text-xs font-semibold text-fg-secondary";
  return (
    <table className="w-full text-[13px] leading-[18px] text-fg">
      <thead className="hidden md:table-header-group">
        <tr className="bg-surface-subtle text-left">
          <th scope="col" className={`rounded-s-md ${th}`}>N° commande</th>
          <th scope="col" className={th}>Date</th>
          <th scope="col" className={`hidden 2xl:table-cell ${th}`}>Articles</th>
          <th scope="col" className={`text-right ${th}`}>Montant</th>
          <th scope="col" className={th}>Statut</th>
          <th scope="col" className={`rounded-e-md ${th}`}><span className="sr-only">Suivi</span></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {orders.map((o) => (
          <tr key={o.number} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 py-3 md:table-row md:py-0">
            <th scope="row" className="text-left font-semibold md:px-2.5 md:py-3">{o.number}</th>
            <td className="text-right whitespace-nowrap text-fg-secondary md:px-2.5 md:py-3 md:text-left">{formatIsoDate(o.date)}</td>
            <td className="col-span-2 max-w-56 truncate text-fg-secondary md:hidden md:px-2.5 md:py-3 2xl:table-cell">{o.items_label}</td>
            <td className="font-semibold whitespace-nowrap md:px-2.5 md:py-3 md:text-right">{o.grand_total}</td>
            <td className="text-right md:px-2.5 md:py-3 md:text-left">
              <ToneBadge label={o.status.label} tone={o.status.tone} />
            </td>
            <td className="col-span-2 text-right md:col-span-1 md:px-2.5 md:py-3 md:text-left">
              <Link href={`/sales/order/view/${o.number}`} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-text hover:underline md:min-h-0">
                {o.can_track ? <><Icon name="truck" size={16} />Suivre</> : "Voir"}
                <span className="sr-only"> la commande {o.number}</span>
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

async function PartnerRefused({ searchParams }: PageProps<"/[lang]/customer/account">) {
  const sp = await searchParams;
  if (sp.partenaire !== "refuse") return null;
  return (
    <div className="mb-4">
      <FormMessage error="L’espace partenaire est réservé aux boutiques partenaires MYCA dont le compte est actif. Contactez le service partenaires si besoin." />
    </div>
  );
}

export default function AccountPage(props: PageProps<"/[lang]/customer/account">) {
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
