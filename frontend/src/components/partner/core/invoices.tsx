import Link from "@/components/i18n/link";
import { getInvoices, href, intParam, param } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { Badge, DataTable, Empty, FilterNav, iconButton, KpiRow, Lines, Notice, Panel, QuickActions, rowClass, SearchForm } from "./ui";

const PATH = "/partenaire/factures";

/** M22 — factures MYCA de la boutique, détail de la facture choisie et PDF. */
export async function InvoicesView({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const d = await getInvoices({ status: param(sp, "statut"), search: param(sp, "q"), selected: intParam(sp, "facture") });
  const base = { q: d.search, statut: d.status === "toutes" ? null : d.status };
  const s = d.selected;

  return (
    <div className="flex flex-col gap-4">
      <KpiRow kpis={d.kpis} />

      <FilterNav label="Filtrer les factures" filters={d.filters} current={d.status} link={(code) => href(PATH, { q: d.search, statut: code === "toutes" ? null : code })} />

      <SearchForm
        action={PATH}
        id="partner-invoices-q"
        label="Rechercher une facture"
        placeholder="Rechercher une facture (n° facture, n° commande)"
        search={d.search}
        hidden={{ statut: base.statut ?? undefined }}
      />

      <section className="rounded-lg border border-line bg-white p-4 shadow-card" aria-labelledby="partner-invoices">
        <h2 id="partner-invoices" className="sr-only">Factures</h2>
        {d.invoices.length ? (
          <DataTable
            caption="Factures MYCA de la boutique"
            head={[
              { label: "N° facture" }, { label: "Date" }, { label: "N° commande" }, { label: "Montant HT", align: "right" }, { label: "TVA", align: "right" },
              { label: "Montant TTC", align: "right" }, { label: "Statut" }, { label: "Actions", srOnly: true },
            ]}
          >
            {d.invoices.map((i) => (
              <tr key={i.id} className={rowClass(s?.id === i.id)} aria-current={s?.id === i.id ? "true" : undefined}>
                <td className="font-semibold whitespace-nowrap text-accent-text md:px-2.5 md:py-3">{i.number}</td>
                <td className="whitespace-nowrap text-fg-secondary md:px-2.5 md:py-3 md:text-fg">{i.date}</td>
                <td className="whitespace-nowrap text-fg-secondary md:px-2.5 md:py-3 md:text-fg">{i.order_label}</td>
                <td className="hidden text-right whitespace-nowrap text-fg md:table-cell md:px-2.5 md:py-3">{i.amount_excl_tax}</td>
                <td className="hidden text-right whitespace-nowrap text-fg md:table-cell md:px-2.5 md:py-3">{i.tax}</td>
                <td className="font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-3 md:text-right md:font-normal">{i.total}</td>
                <td className="md:px-2.5 md:py-3"><Badge badge={i.status} /></td>
                <td className="col-span-2 md:px-2.5 md:py-2">
                  <span className="flex items-center gap-1">
                    <Link href={href(PATH, { ...base, facture: i.id })} scroll={false} className={iconButton} aria-label={`Détail de la facture ${i.number}`}>
                      <PIcon name="eye" size={16} />
                    </Link>
                    <a href={`${PATH}/${i.id}/pdf`} className={iconButton} aria-label={`Télécharger la facture ${i.number} (PDF)`}>
                      <PIcon name="download" size={16} />
                    </a>
                  </span>
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty>Aucune facture ne correspond à ces critères.</Empty>
        )}
      </section>

      {s && (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Panel id="partner-invoice-detail" icon="file" title={`Détail de la facture : ${s.number}`} aside={<Badge badge={s.status} className="ms-auto" />}>
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_240px]">
              <div className="relative overflow-x-auto">
                <table className="w-full text-[13px] leading-[18px]">
                  <caption className="sr-only">Articles de la facture {s.number}</caption>
                  <thead>
                    <tr className="bg-surface-subtle text-left text-xs leading-4 font-semibold text-fg-secondary">
                      <th scope="col" className="px-2.5 py-2">Article</th>
                      <th scope="col" className="px-2.5 py-2 text-right">Qté</th>
                      <th scope="col" className="px-2.5 py-2 text-right">PU HT</th>
                      <th scope="col" className="px-2.5 py-2 text-right">Total HT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.items.map((it, n) => (
                      <tr key={n} className="border-b border-line">
                        <td className="px-2.5 py-2 text-fg">{it.name}</td>
                        <td className="px-2.5 py-2 text-right text-fg">{it.qty}</td>
                        <td className="px-2.5 py-2 text-right whitespace-nowrap text-fg">{it.price}</td>
                        <td className="px-2.5 py-2 text-right whitespace-nowrap text-fg">{it.row_total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Lines lines={s.summary} />
            </div>
          </Panel>

          <Panel id="partner-invoice-actions" icon="zap" title="Actions rapides">
            <QuickActions
              actions={[
                { href: `${PATH}/${s.id}/pdf`, label: "Télécharger la facture (PDF)", icon: "download", primary: true, download: true },
                { href: `/partenaire/commandes?commande=${s.order_id}`, label: "Voir la commande", icon: "layers" },
                { href: "/contact", label: "Une question sur cette facture", icon: "headset" },
              ]}
            />
          </Panel>
        </div>
      )}

      <Notice tone="warning">
        Ces documents sont émis par MYCA à votre boutique (achats au tarif partenaire). Ils ne remplacent pas les factures que votre
        boutique émet à ses propres clients en dropshipping.
      </Notice>
    </div>
  );
}
