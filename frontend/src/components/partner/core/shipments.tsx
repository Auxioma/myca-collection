import Link from "@/components/i18n/link";
import { getShipments, href, intParam, param } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { Badge, DataTable, Empty, FilterNav, iconButton, KpiRow, Panel, QuickActions, rowClass, SearchForm, Thumb, Tracking } from "./ui";

const PATH = "/partenaire/livraisons";

/** M20 — expéditions de la boutique, détail et étapes réelles (pas de carte ni d'acheminement inventé). */
export async function ShipmentsView({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const d = await getShipments({ status: param(sp, "statut"), search: param(sp, "q"), selected: intParam(sp, "commande") });
  const base = { q: d.search, statut: d.status === "toutes" ? null : d.status };
  const s = d.selected;

  return (
    <div className="flex flex-col gap-4">
      <KpiRow kpis={d.kpis} />

      <FilterNav label="Filtrer les livraisons" filters={d.filters} current={d.status} link={(code) => href(PATH, { q: d.search, statut: code === "toutes" ? null : code })} />

      <SearchForm
        action={PATH}
        id="partner-shipments-q"
        label="Rechercher une livraison"
        placeholder="Rechercher (n° commande, n° suivi, client, ville…)"
        search={d.search}
        hidden={{ statut: base.statut ?? undefined }}
      />

      <section className="rounded-lg border border-line bg-white p-4 shadow-card" aria-labelledby="partner-shipments">
        <h2 id="partner-shipments" className="sr-only">Expéditions</h2>
        {d.shipments.length ? (
          <DataTable
            caption="Expéditions de la boutique"
            head={[{ label: "N° commande" }, { label: "N° suivi" }, { label: "Transporteur" }, { label: "Destination" }, { label: "Expédition" }, { label: "Statut" }, { label: "Détail", srOnly: true }]}
          >
            {d.shipments.map((r) => (
              <tr key={r.id} className={rowClass(s?.id === r.id)} aria-current={s?.id === r.id ? "true" : undefined}>
                <td className="font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-3">{r.number}</td>
                <td className="text-fg md:px-2.5 md:py-3 md:whitespace-nowrap">{r.track_number}</td>
                <td className="text-fg-secondary md:px-2.5 md:py-3 md:text-fg">
                  <span className="flex items-center gap-1.5"><PIcon name="box" size={14} className="shrink-0" />{r.carrier}</span>
                </td>
                <td className="text-fg-secondary md:px-2.5 md:py-3 md:text-fg">{r.destination}</td>
                <td className="whitespace-nowrap text-fg-secondary md:px-2.5 md:py-3 md:text-fg">{r.date}</td>
                <td className="md:px-2.5 md:py-3"><Badge badge={r.status} /></td>
                <td className="col-span-2 md:px-2.5 md:py-2">
                  <Link href={href(PATH, { ...base, commande: r.order_id })} scroll={false} className={iconButton} aria-label={`Détail de la livraison ${r.number}`}>
                    <PIcon name="eye" size={16} />
                  </Link>
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty>Aucune expédition ne correspond à ces critères.</Empty>
        )}
      </section>

      {s && (
        <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)]">
          <Panel id="partner-shipment-detail" icon="truck" title={`Détail de la livraison : ${s.number}`} className="xl:col-span-2 2xl:col-span-1">
            <div className="flex gap-4">
              <Thumb src={s.image_url} size={120} className="hidden size-[120px] sm:block" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                {s.product_label && <p className="text-[13px] leading-[18px] font-semibold text-fg">{s.product_label}</p>}
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs leading-4">
                  {s.details.map((l) => (
                    <div key={l.label} className="contents">
                      <dt className="text-fg-secondary">{l.label}</dt>
                      <dd className="text-right font-semibold break-words text-fg">{l.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Panel>

          <Panel id="partner-shipment-tracking" icon="map-pin" title="Suivi">
            <Tracking label={`Suivi de la commande ${s.number}`} steps={s.steps} />
            <p className="mt-3 text-xs leading-4 text-fg-muted">Étapes horodatées par MYCA. Le suivi détaillé du transporteur sera affiché une fois son API connectée.</p>
          </Panel>

          <Panel id="partner-shipment-actions" icon="zap" title="Actions rapides">
            <QuickActions
              actions={[
                { href: `/partenaire/commandes?commande=${s.order_id}`, label: "Voir la commande", icon: "layers" },
                { href: "/contact", label: "Signaler un problème de livraison", icon: "alert" },
                { href: "/contact", label: "Contacter le support", icon: "headset" },
              ]}
            />
          </Panel>
        </div>
      )}
    </div>
  );
}
