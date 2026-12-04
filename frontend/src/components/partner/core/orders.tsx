import Link from "@/components/i18n/link";
import { getOrders, href, intParam, param } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { PrintButton } from "./print-button";
import {
  Badge, DataTable, Empty, field, fieldLabel, FilterNav, iconButton, KpiRow, Lines, Panel, QuickActions, rowClass,
  SearchForm, Thumb, Tracking, type QuickAction,
} from "./ui";

const PATH = "/partenaire/commandes";

/** M19 — liste filtrée des commandes de la boutique et détail de la commande choisie. */
export async function OrdersView({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const d = await getOrders({ status: param(sp, "statut"), period: param(sp, "periode"), search: param(sp, "q"), selected: intParam(sp, "commande") });
  const base = { q: d.search, periode: d.period === "tout" ? null : d.period };
  const statut = d.status === "toutes" ? null : d.status;
  const s = d.selected;

  const actions: QuickAction[] = s
    ? [
        { href: `/partenaire/livraisons?commande=${s.id}`, label: "Suivre la livraison", icon: "map-pin", primary: true },
        ...(s.invoice_id ? [{ href: `/partenaire/factures?facture=${s.invoice_id}`, label: "Voir la facture", icon: "file" }] : []),
      ]
    : [];
  const after: QuickAction[] = s
    ? [
        ...(s.can_request_return ? [{ href: `/partenaire/retours/demande?commande=${s.id}`, label: "Demander un retour / SAV", icon: "refresh" }] : []),
        { href: "/contact", label: "Contacter le support", icon: "headset" },
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <KpiRow kpis={d.kpis} />

      <FilterNav label="Filtrer par statut" filters={d.filters} current={d.status} link={(code) => href(PATH, { ...base, statut: code === "toutes" ? null : code })} />

      <SearchForm
        action={PATH}
        id="partner-orders-q"
        label="Rechercher une commande"
        placeholder="Rechercher une commande (n°, référence, modèle, destinataire…)"
        search={d.search}
        hidden={{ statut: statut ?? undefined }}
        columns="md:grid-cols-[minmax(0,1fr)_200px_auto_auto]"
        extra={
          <div>
            <label htmlFor="partner-orders-period" className={fieldLabel}>Période</label>
            <select id="partner-orders-period" name="periode" defaultValue={d.period} className={field}>
              {d.periods.map((p) => <option key={p.code} value={p.code}>{p.label}</option>)}
            </select>
          </div>
        }
      />

      <section className="rounded-lg border border-line bg-white p-4 shadow-card" aria-labelledby="partner-orders">
        <h2 id="partner-orders" className="sr-only">Commandes</h2>
        {d.orders.length ? (
          <DataTable
            caption="Commandes de la boutique"
            head={[
              { label: "N° commande" }, { label: "Date" }, { label: "Destinataire" }, { label: "Mode" }, { label: "Produits" },
              { label: "Quantité", align: "right" }, { label: "Montant HT", align: "right" }, { label: "Statut" }, { label: "Expédition", className: "2xl:table-cell hidden" },
              { label: "Actions", srOnly: true },
            ]}
          >
            {d.orders.map((o) => (
              <tr key={o.id} className={rowClass(s?.id === o.id)} aria-current={s?.id === o.id ? "true" : undefined}>
                <td className="font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-3">{o.number}</td>
                <td className="whitespace-nowrap text-fg-secondary md:px-2.5 md:py-3 md:text-fg">{o.date}</td>
                <td className="text-fg md:px-2.5 md:py-3">{o.recipient}</td>
                <td className="md:px-2.5 md:py-3">{o.mode && <Badge badge={o.mode} />}</td>
                <td className="col-span-2 md:px-2.5 md:py-3">{o.products_label}</td>
                <td className="text-fg-secondary md:px-2.5 md:py-3 md:text-right md:text-fg">{o.qty_label}</td>
                <td className="font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-3 md:text-right md:font-normal">{o.amount_excl_tax}</td>
                <td className="md:px-2.5 md:py-3"><Badge badge={o.status} /></td>
                <td className="text-fg-secondary md:hidden md:px-2.5 md:py-3 md:whitespace-nowrap md:text-fg 2xl:table-cell">{o.shipping_label}</td>
                <td className="col-span-2 md:px-2.5 md:py-2">
                  <span className="flex items-center gap-1">
                    <Link href={href(PATH, { ...base, statut, commande: o.id })} scroll={false} className={iconButton} aria-label={`Afficher le détail de la commande ${o.number}`}>
                      <PIcon name="eye" size={16} />
                    </Link>
                    {o.invoice_id && (
                      <>
                        <Link href={`/partenaire/factures?facture=${o.invoice_id}`} className={iconButton} aria-label={`Facture de la commande ${o.number}`}>
                          <PIcon name="file" size={16} />
                        </Link>
                        <a href={`/partenaire/factures/${o.invoice_id}/pdf`} className={iconButton} aria-label={`Télécharger la facture de la commande ${o.number} (PDF)`}>
                          <PIcon name="download" size={16} />
                        </a>
                      </>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty>Aucune commande ne correspond à ces critères.</Empty>
        )}
      </section>

      {s && (
        <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-[minmax(0,570fr)_minmax(0,260fr)_minmax(0,262fr)]">
          <Panel id="partner-order-detail" icon="cart" title={`Détail de la commande : ${s.number}`} className="xl:col-span-2 2xl:col-span-1">
            <div className="grid gap-4 md:grid-cols-[150px_minmax(0,1fr)_minmax(0,220px)]">
              <Thumb src={s.image_url} size={150} className="hidden size-[150px] md:block" />
              <div className="flex min-w-0 flex-col gap-3">
                <table className="w-full text-[13px] leading-[18px]">
                  <caption className="sr-only">Articles de la commande {s.number}</caption>
                  <thead>
                    <tr className="bg-surface-subtle text-left text-xs leading-4 font-semibold text-fg-secondary">
                      <th scope="col" className="px-2.5 py-2">Article</th>
                      <th scope="col" className="px-2.5 py-2 text-right">Qté</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.items.map((it, i) => (
                      <tr key={i} className="border-b border-line">
                        <td className="px-2.5 py-2 text-fg">{it.name}<span className="block text-xs leading-4 text-fg-muted">{it.sku}</span></td>
                        <td className="px-2.5 py-2 text-right text-fg">{it.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {s.delivery && (
                  <p className="text-xs leading-4 text-fg-secondary"><span className="font-semibold text-fg">Livraison :</span> {s.delivery}</p>
                )}
              </div>
              <Lines lines={s.totals} />
            </div>
          </Panel>

          <Panel id="partner-order-tracking" icon="truck" title="Suivi de la commande">
            <Tracking label={`Suivi de la commande ${s.number}`} steps={s.steps} />
          </Panel>

          <Panel id="partner-order-actions" icon="zap" title="Actions rapides" className="print:hidden">
            <div className="flex flex-col gap-2.5">
              <QuickActions actions={actions} />
              <PrintButton label="Imprimer le bon de commande" />
              <QuickActions actions={after} />
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
