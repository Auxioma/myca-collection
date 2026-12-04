import type { Metadata } from "next";
import { lhref } from "@/lib/i18n/server";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getQuotes, type QuoteSummary } from "@/lib/quote";
import { AccountBanner, AccountSkeleton } from "@/components/account/account-ui";
import { Icon, type IconName } from "@/components/icon";
import { QuoteActions } from "@/components/quote/quote-actions";
import { Badge, btnPrimary, btnSecondary, card, cardTitle, field } from "@/components/quote/myca-ui";

export const metadata: Metadata = { title: "Mes devis", robots: { index: false } };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const KPI_ICONS: Record<string, IconName | "alert"> = {
  tous: "file",
  "en-attente": "clock",
  acceptes: "check-circle",
  refuses: "alert",
  brouillons: "edit",
};

/** URL de la liste en gardant filtre et recherche (comme la page Hyvä). */
function listHref(params: { filtre?: string; q?: string; devis?: number }) {
  const sp = new URLSearchParams();
  if (params.filtre && params.filtre !== "tous") sp.set("filtre", params.filtre);
  if (params.q) sp.set("q", params.q);
  if (params.devis) sp.set("devis", String(params.devis));
  const s = sp.toString();
  return s ? `/devis?${s}` : "/devis";
}

const iconLink =
  "inline-flex size-11 items-center justify-center rounded-md text-fg-secondary hover:bg-surface-subtle hover:text-fg md:size-8";

function QuoteRow({ quote, selected, filter, search }: { quote: QuoteSummary; selected: boolean; filter: string; search: string }) {
  const td = "md:px-2.5 md:py-3";
  return (
    <tr className={`grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-b border-line py-3 md:table-row md:py-0 ${selected ? "md:bg-gold-100" : ""}`}>
      <td className={`font-semibold whitespace-nowrap text-fg ${td}`}>{quote.increment_id}</td>
      <td className={`whitespace-nowrap text-fg-secondary md:text-fg ${td}`}>{quote.created_label}</td>
      <td className={`col-span-2 text-fg ${td}`}>{quote.summary}</td>
      <td className={`hidden whitespace-nowrap text-fg md:table-cell md:text-right ${td}`}>{quote.subtotal_excl_tax ?? "—"}</td>
      <td className={`hidden whitespace-nowrap text-fg md:table-cell md:text-right ${td}`}>{quote.tax_amount ?? "—"}</td>
      <td className={`font-semibold whitespace-nowrap text-fg md:text-right md:font-normal ${td}`}>{quote.grand_total ?? "À chiffrer"}</td>
      <td className={td}>
        <Badge tone={quote.status.tone}>{quote.status.label}</Badge>
      </td>
      <td className={`whitespace-nowrap text-fg-secondary md:text-fg ${td}`}>{quote.valid_until_label}</td>
      <td className="col-span-2 md:px-2.5 md:py-2">
        <span className="flex items-center gap-1">
          <Link href={listHref({ filtre: filter, q: search, devis: quote.id })} scroll={false} className={iconLink} aria-label={`Afficher le devis ${quote.increment_id}`} aria-current={selected ? "true" : undefined}>
            <Icon name="eye" size={16} />
          </Link>
          {quote.has_pdf && (
            <a href={`/devis/pdf?id=${quote.id}`} className={iconLink} aria-label={`Télécharger le devis ${quote.increment_id} (PDF)`}>
              <Icon name="download" size={16} />
            </a>
          )}
        </span>
      </td>
    </tr>
  );
}

async function Quotes({ searchParams }: PageProps<"/[lang]/devis">) {
  const formAction = await lhref("/devis");
  const sp = await searchParams;
  const data = await getQuotes({ filter: one(sp.filtre), search: one(sp.q).trim(), selected: Number(one(sp.devis)) || undefined });
  const { filter, search, items, selected } = data;
  const th = "px-2.5 py-2";

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5" aria-label="Indicateurs">
        {data.kpis.map((kpi) => {
          const icon = KPI_ICONS[kpi.code] ?? "file";
          const current = kpi.code === filter;
          return (
            <li key={kpi.code}>
              <Link
                href={listHref({ filtre: kpi.code })}
                aria-current={current ? "page" : undefined}
                className={`${card} flex h-full items-center gap-3 p-4 shadow-card hover:border-line-strong ${current ? "border-accent!" : ""}`}
              >
                {icon === "alert" ? <Icon name="alert" size={26} className="shrink-0 text-icon-kpi" /> : <Icon name={icon} size={26} className="shrink-0 text-icon-kpi" />}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs leading-4 font-semibold text-fg-secondary">{kpi.label}</span>
                  <span className="text-[22px] leading-7 font-bold text-fg">{kpi.count}</span>
                </span>
                <Icon name="chevron-right" size={16} className="shrink-0 text-fg-secondary" />
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <form method="get" action={formAction} className="flex gap-2" role="search">
          {filter !== "tous" && <input type="hidden" name="filtre" value={filter} />}
          <label htmlFor="myca-quote-q" className="sr-only">Rechercher un devis</label>
          <input id="myca-quote-q" type="search" name="q" defaultValue={search} className={field} placeholder="Rechercher un devis (n°, produit…)" />
          <button type="submit" className={`${btnSecondary} shrink-0`} aria-label="Rechercher">
            <Icon name="search" size={16} />
          </button>
        </form>
        <Link href="/checkout/cart?devis=1" className={btnPrimary}>
          <Icon name="send" size={16} />
          Demander un devis
        </Link>
      </div>

      <section className={`${card} p-4`} aria-labelledby="myca-quotes-table">
        <h2 id="myca-quotes-table" className="sr-only">Devis</h2>
        {items.length ? (
          <div className="relative md:overflow-x-auto">
            <table className="w-full text-[13px] leading-[18px]">
              <thead className="hidden md:table-header-group">
                <tr className="bg-surface-subtle text-left text-xs leading-4 font-semibold text-fg-secondary">
                  <th scope="col" className={th}>N° devis</th>
                  <th scope="col" className={th}>Date</th>
                  <th scope="col" className={th}>Articles</th>
                  <th scope="col" className={`${th} text-right`}>Montant HT</th>
                  <th scope="col" className={`${th} text-right`}>TVA</th>
                  <th scope="col" className={`${th} text-right`}>Montant TTC</th>
                  <th scope="col" className={th}>Statut</th>
                  <th scope="col" className={th}>Validité</th>
                  <th scope="col" className={th}><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {items.map((q) => (
                  <QuoteRow key={q.id} quote={q} selected={selected?.quote.id === q.id} filter={filter} search={search} />
                ))}
              </tbody>
            </table>
          </div>
        ) : data.total_count ? (
          <p className="text-[13px] leading-[18px] text-fg-secondary">Aucun devis ne correspond à ces critères.</p>
        ) : (
          <p className="text-[13px] leading-[18px] text-fg-secondary">
            Vous n’avez pas encore de devis. Ajoutez les articles et quantités souhaités à votre panier, puis choisissez « Demander un devis ».
          </p>
        )}
      </section>

      {selected && (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,650fr)_minmax(0,298fr)_minmax(0,298fr)]">
          <section className={`${card} p-4`} aria-labelledby="myca-quote-detail">
            <h2 id="myca-quote-detail" className={cardTitle}>
              <Icon name="file" size={18} />
              Détail du devis : {selected.quote.increment_id}
            </h2>
            <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]">
              <div className="flex gap-3">
                {selected.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selected.image_url} alt="" className="hidden size-[110px] shrink-0 object-contain sm:block" width={110} height={110} loading="lazy" />
                )}
                <dl className="grid flex-1 grid-cols-[auto_1fr] content-start gap-x-3 gap-y-2 text-xs leading-4 lg:min-w-[200px]">
                  <dt className="text-fg-secondary">Devis du</dt>
                  <dd className="text-right font-semibold whitespace-nowrap text-fg">{selected.quote.created_label}</dd>
                  <dt className="text-fg-secondary">Statut</dt>
                  <dd className="text-right"><Badge tone={selected.quote.status.tone}>{selected.quote.status.label}</Badge></dd>
                  <dt className="text-fg-secondary">Validité</dt>
                  <dd className="text-right font-semibold whitespace-nowrap text-fg">{selected.quote.valid_until_label}</dd>
                  {selected.order_increment_id && (
                    <>
                      <dt className="text-fg-secondary">Commande</dt>
                      <dd className="text-right font-semibold text-fg">{selected.order_increment_id}</dd>
                    </>
                  )}
                </dl>
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <table className="w-full text-xs leading-4">
                  <thead>
                    <tr className="bg-surface-subtle text-left font-semibold text-fg-secondary">
                      <th scope="col" className="px-2 py-1.5">Article</th>
                      <th scope="col" className="px-2 py-1.5 text-right">Qté</th>
                      <th scope="col" className="px-2 py-1.5 text-right">PU TTC</th>
                      <th scope="col" className="px-2 py-1.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.items.map((item, i) => (
                      <tr key={`${item.sku}-${i}`} className="border-b border-line">
                        <td className="px-2 py-2 text-fg">{item.name}</td>
                        <td className="px-2 py-2 text-right text-fg">{item.qty}</td>
                        <td className="px-2 py-2 text-right whitespace-nowrap text-fg">{item.unit_price}</td>
                        <td className="px-2 py-2 text-right whitespace-nowrap text-fg">{item.row_total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {selected.quote.priced ? (
                  <dl className="flex flex-col gap-1 text-[13px] leading-[18px]">
                    <div className="flex justify-between"><dt className="text-fg-secondary">Total HT</dt><dd className="font-semibold text-fg">{selected.quote.subtotal_excl_tax}</dd></div>
                    <div className="flex justify-between"><dt className="text-fg-secondary">TVA</dt><dd className="font-semibold text-fg">{selected.quote.tax_amount}</dd></div>
                    <div className="flex justify-between rounded-md bg-gold-100 px-3 py-2"><dt className="font-semibold text-fg">Total TTC</dt><dd className="font-bold text-fg">{selected.quote.grand_total}</dd></div>
                  </dl>
                ) : (
                  <p className="text-xs leading-4 text-fg-secondary">Les prix seront indiqués dans la proposition de MYCA.</p>
                )}
                {selected.proposal_note && (
                  <p className="text-xs leading-4 whitespace-pre-line text-fg">
                    <span className="font-semibold">Conditions :</span> {selected.proposal_note}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className={`${card} p-4`} aria-labelledby="myca-quote-tracking">
            <h2 id="myca-quote-tracking" className={cardTitle}>
              <Icon name="trend" size={18} />
              Suivi du devis
            </h2>
            <ol className="flex flex-col">
              {selected.steps.map((step, index) => (
                <li key={`${step.label}-${index}`} className="relative flex gap-3 pb-4 last:pb-0">
                  {index < selected.steps.length - 1 && (
                    <span className={`absolute top-4 bottom-0 left-[6px] w-0.5 ${step.done ? "bg-green-600" : "bg-gray-300"}`} aria-hidden="true" />
                  )}
                  <span className={`relative mt-1 size-3.5 shrink-0 rounded-pill ${step.done ? "bg-green-600" : "bg-gray-300"}`} aria-hidden="true" />
                  <span className="flex flex-col">
                    <span className={`text-[13px] leading-[18px] font-semibold ${step.done ? "text-fg" : "text-fg-secondary"}`}>
                      {step.label}
                      <span className="sr-only"> ({step.done ? "fait" : "à venir"})</span>
                    </span>
                    <span className="text-xs leading-4 text-fg-muted">{step.date_label ?? "(à venir)"}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className={`${card} flex flex-col gap-2.5 p-4`} aria-labelledby="myca-quote-actions">
            <h2 id="myca-quote-actions" className={`${cardTitle} mb-1`}>
              <Icon name="zap" size={18} />
              Actions
            </h2>
            <QuoteActions
              key={selected.quote.id}
              quoteId={selected.quote.id}
              incrementId={selected.quote.increment_id}
              actions={selected.actions}
              hasPdf={selected.quote.has_pdf}
            />
          </section>
        </div>
      )}

      <p className="flex gap-2 rounded-md bg-info-bg p-3 text-xs leading-4 text-info">
        <Icon name="info" size={16} className="mt-px shrink-0" />
        <span>Acceptation d’un devis ≠ facture : aucune facturation avant la commande et son paiement. Version PDF figée et datée ; validité affichée.</span>
      </p>
    </div>
  );
}

export default function QuotesPage(props: PageProps<"/[lang]/devis">) {
  return (
    <>
      <AccountBanner title="Mes devis" subtitle="Demandez, suivez et gérez vos devis personnalisés." />
      <Suspense fallback={<AccountSkeleton />}>
        <Quotes {...props} />
      </Suspense>
    </>
  );
}
