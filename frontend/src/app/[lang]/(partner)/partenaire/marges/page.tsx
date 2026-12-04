import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Kpis, PartnerBanner } from "@/components/partner/partner-ui";
import { PeriodSelect } from "@/components/partner/sales/period-select";
import { ProductsTable } from "@/components/partner/sales/products-table";
import { DeclareSaleForm, SalePricesForm } from "@/components/partner/sales/sales-forms";
import { TrendChart } from "@/components/partner/sales/trend-chart";
import { badge, badgeTone, bodyS, btnPrimary, btnSecondary, btnSecondaryBlock, caption, captionStrong, card, cardTitle } from "@/components/partner/sales/ui";
import { getMargins, marginsHref, parsePeriod, parseView, type Margins, type MarginView } from "@/lib/partner-sales";

export const metadata: Metadata = { title: "Mes marges & ventes", robots: { index: false } };

const TABS: [MarginView, IconName, string][] = [
  ["ensemble", "chart", "Vue d’ensemble"],
  ["ventes", "layers", "Détail des ventes"],
  ["produits", "shirt", "Marges par produit"],
  ["prix", "edit", "Ajuster mes prix de vente"],
];

/** Icônes Hyvä des indicateurs absentes du jeu partagé (components/icon.tsx) : équivalent le plus proche. */
const KPI_ICONS: Record<string, IconName> = { tag: "euro" };

const section = `${card} p-4 shadow-card`;
const empty = <p className={`${bodyS} text-fg-secondary`}>Aucune vente déclarée sur la période.</p>;

function Bars({ items, tone }: { items: Margins["shares"]; tone: "navy" | "green" }) {
  if (!items.length) return empty;
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((b) => (
        <li key={b.name} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 ${bodyS}`}>
          <span className="truncate text-fg">{b.name}</span>
          <span className={`font-semibold ${b.negative ? "text-danger" : "text-fg"}`}>{b.label}</span>
          <span className="col-span-2 h-2 rounded-pill bg-surface-subtle" aria-hidden="true">
            <span className={`block h-2 rounded-pill ${tone === "navy" ? "bg-navy-900" : "bg-green-600"}`} style={{ width: `${b.percent}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Overview({ m }: { m: Margins }) {
  return (
    <>
      <div className="grid gap-4 xl:grid-cols-3">
        <section className={section} aria-labelledby="myca-margins-trend">
          <h2 id="myca-margins-trend" className={cardTitle}><Icon name="trend" size={18} className="text-accent-text" />Évolution des ventes (CA)</h2>
          <TrendChart months={m.chart.months} axisMax={m.chart.axis_max} axisLabels={m.chart.axis_labels} labelledBy="myca-margins-trend" />
        </section>
        <section className={section} aria-labelledby="myca-margins-share">
          <h2 id="myca-margins-share" className={cardTitle}><Icon name="chart" size={18} className="text-accent-text" />Répartition du CA par modèle</h2>
          <Bars items={m.shares} tone="navy" />
        </section>
        <section className={section} aria-labelledby="myca-margins-rate">
          <h2 id="myca-margins-rate" className={cardTitle}><Icon name="shirt" size={18} className="text-accent-text" />Taux de marge par modèle</h2>
          <Bars items={m.rates} tone="green" />
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,575fr)_minmax(0,358fr)_minmax(0,298fr)]">
        <section className={section} aria-labelledby="myca-margins-top">
          <h2 id="myca-margins-top" className={cardTitle}>
            <Icon name="trophy" size={18} className="text-accent-text" />Top ventes <span className="font-normal text-fg-secondary">({m.period_label})</span>
          </h2>
          <ProductsTable products={m.products.slice(0, 5)} />
        </section>
        <section className={section} aria-labelledby="myca-margins-kpis">
          <h2 id="myca-margins-kpis" className={cardTitle}><Icon name="target" size={18} className="text-accent-text" />Indicateurs de rentabilité</h2>
          <dl className={`flex flex-col divide-y divide-line ${bodyS}`}>
            {(
              [
                ["Marge moyenne par article", m.profitability.margin_per_item],
                ["Coût d’achat total (MYCA)", m.profitability.cost],
                ["Marge brute estimée", m.profitability.margin],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-2.5">
                <dt className="text-fg">{label}</dt>
                <dd className="font-semibold text-fg">{value}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-fg">Rentabilité estimée</dt>
              <dd><span className={`${badge} ${m.profitability.positive ? badgeTone.success : badgeTone.danger}`}>{m.profitability.rate}</span></dd>
            </div>
          </dl>
          <p className={`mt-2 ${caption} text-fg-secondary`}>Rentabilité : marge estimée rapportée au coût d’achat MYCA des ventes déclarées.</p>
        </section>
        <section className={`${section} flex flex-col gap-2.5`} aria-labelledby="myca-margins-actions">
          <h2 id="myca-margins-actions" className={`${cardTitle} mb-1`}><Icon name="zap" size={18} className="text-accent-text" />Actions rapides</h2>
          {(
            [
              ["edit", "Ajuster mes prix de vente", marginsHref("prix", 30)],
              ["layers", "Déclarer le prix d’une commande", marginsHref("ventes", 30)],
            ] as const
          ).map(([icon, label, href]) => (
            <Link key={label} href={href} className={btnSecondaryBlock}>
              <span className="flex items-center gap-2"><Icon name={icon} size={16} className="text-accent-text" />{label}</span>
              <Icon name="chevron-right" size={16} />
            </Link>
          ))}
          <a href="/partenaire/marges/export" download className={btnSecondaryBlock}>
            <span className="flex items-center gap-2"><Icon name="download" size={16} className="text-accent-text" />Exporter les ventes (CSV)</span>
            <Icon name="chevron-right" size={16} />
          </a>
        </section>
      </div>
    </>
  );
}

function Sales({ m }: { m: Margins }) {
  const th = "px-2.5 py-2";
  return (
    <section className={section} aria-labelledby="myca-margins-sales">
      <h2 id="myca-margins-sales" className={cardTitle}><Icon name="layers" size={18} className="text-accent-text" />Détail des ventes en dropshipping</h2>
      <p className={`mb-3 ${caption} text-fg-secondary`}>
        Indiquez ce que votre client vous a payé HT : ce montant remplace votre grille de prix pour cette commande. Laissez vide pour revenir à la grille.
      </p>
      {m.orders.length ? (
        <div className="relative md:overflow-x-auto">
          <table className={`w-full ${bodyS}`}>
            <thead className="hidden md:table-header-group">
              <tr className={`bg-surface-subtle text-left ${captionStrong} text-fg-secondary`}>
                <th scope="col" className={th}>Commande</th>
                <th scope="col" className={th}>Date</th>
                <th scope="col" className={`${th} text-right`}>Qté</th>
                <th scope="col" className={`${th} text-right`}>Achat MYCA HT</th>
                <th scope="col" className={`${th} text-right`}>Vente HT</th>
                <th scope="col" className={th}>Origine du prix</th>
                <th scope="col" className={th}>Déclarer le prix de vente HT</th>
              </tr>
            </thead>
            <tbody>
              {m.orders.map((o) => (
                <tr key={o.order_id} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-b border-line py-3 md:table-row md:py-0">
                  <td className="font-semibold text-fg md:px-2.5 md:py-3">{o.increment_id}</td>
                  <td className="text-fg-secondary md:px-2.5 md:py-3 md:text-fg">{o.date}</td>
                  <td className="text-fg md:px-2.5 md:py-3 md:text-right">{o.qty}</td>
                  <td className="text-fg md:px-2.5 md:py-3 md:text-right"><span className="md:hidden">Achat MYCA HT </span>{o.cost}</td>
                  <td className="font-semibold text-fg md:px-2.5 md:py-3 md:text-right"><span className="font-normal md:hidden">Vente HT </span>{o.sale}</td>
                  <td className="md:px-2.5 md:py-3">
                    <span className={`${badge} ${o.source === null ? badgeTone.warning : badgeTone.neutral}`}>{o.source_label}</span>
                  </td>
                  <td className="col-span-2 md:px-2.5 md:py-2">
                    <DeclareSaleForm orderId={o.order_id} incrementId={o.increment_id} value={o.declared_value} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={`${bodyS} text-fg-secondary`}>Aucune vente en dropshipping sur la période.</p>
      )}
    </section>
  );
}

function Prices({ m }: { m: Margins }) {
  return (
    <section className={section} aria-labelledby="myca-margins-prices">
      <h2 id="myca-margins-prices" className={cardTitle}><Icon name="edit" size={18} className="text-accent-text" />Mes prix de vente</h2>
      <p className={`mb-3 ${caption} text-fg-secondary`}>
        Votre prix de vente HT habituel pour chaque modèle. Il sert à estimer vos ventes en dropshipping dont vous n’avez pas déclaré le montant.
      </p>
      {m.models.length ? (
        <SalePricesForm models={m.models} isOwner={m.is_owner} />
      ) : (
        <p className={`${bodyS} text-fg-secondary`}>Vos modèles apparaîtront ici après votre première vente en dropshipping.</p>
      )}
    </section>
  );
}

async function MarginsContent({ searchParams }: PageProps<"/[lang]/partenaire/marges">) {
  const sp = await searchParams;
  const view = parseView(sp.vue);
  const period = parsePeriod(sp.periode);
  const m = await getMargins(view, period);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Kpis kpis={m.kpis.map((k) => ({ ...k, icon: KPI_ICONS[k.icon] ?? k.icon }))} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <nav aria-label="Vues">
          <ul className="flex flex-wrap gap-2">
            {TABS.map(([code, icon, label]) => (
              <li key={code}>
                <Link
                  href={marginsHref(code, period)}
                  className={code === view ? btnPrimary : btnSecondary}
                  aria-current={code === view ? "page" : undefined}
                  scroll={false}
                >
                  <Icon name={icon} size={16} />{label}
                </Link>
              </li>
            ))}
            <li>
              <a href="/partenaire/marges/export" download className={btnSecondary}>
                <Icon name="download" size={16} />Export CSV
              </a>
            </li>
          </ul>
        </nav>
        <PeriodSelect key={`${view}-${period}`} view={view} period={period} periods={m.periods} />
      </div>

      {view === "ensemble" && <Overview m={m} />}
      {view === "produits" && (
        <section className={section} aria-labelledby="myca-margins-products">
          <h2 id="myca-margins-products" className={cardTitle}><Icon name="shirt" size={18} className="text-accent-text" />Marges par produit</h2>
          <ProductsTable products={m.products} />
        </section>
      )}
      {view === "ventes" && <Sales m={m} />}
      {view === "prix" && <Prices m={m} />}

      <p className={`flex gap-2 rounded-md bg-warning-bg p-3 ${caption} text-warning`}>
        <Icon name="alert" size={16} className="mt-px shrink-0" />
        <span>
          Le chiffre d’affaires provient des prix de vente déclarés par la boutique (commandes en dropshipping). La marge affichée est une
          estimation après prix MYCA et frais de port — ce n’est ni la marge MYCA ni un bénéfice net certain.
          {m.public_fallback && " Sans prix déclaré, le prix public conseillé sert d’estimation."}
        </span>
      </p>
    </div>
  );
}

function MarginsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-lg bg-surface-subtle" />)}
      </div>
      <div className="h-11 animate-pulse rounded-lg bg-surface-subtle" />
      <div className="h-72 animate-pulse rounded-lg bg-surface-subtle" />
    </div>
  );
}

export default function MarginsPage(props: PageProps<"/[lang]/partenaire/marges">) {
  return (
    <>
      <PartnerBanner
        kicker="MES MARGES & VENTES"
        title="Mes marges & ventes MYCA"
        subtitle="Suivez vos ventes déclarées, vos marges estimées, votre rentabilité et les performances de vos modèles."
      />
      <Suspense fallback={<MarginsSkeleton />}>
        <MarginsContent {...props} />
      </Suspense>
    </>
  );
}
