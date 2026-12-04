import Link from "@/components/i18n/link";
import { getCustomers, href, param } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { Badge, DataTable, Empty, FilterNav, iconButton, IconLines, Initials, KpiRow, Notice, Panel, rowClass, SearchForm } from "./ui";

const PATH = "/partenaire/clients";

/** M24 — clients finaux (destinataires en dropshipping), segments et fiche client. */
export async function CustomersView({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const d = await getCustomers({ segment: param(sp, "segment"), search: param(sp, "q"), selected: param(sp, "client") });
  const base = { q: d.search, segment: d.segment === "tous" ? null : d.segment };
  const s = d.selected;

  return (
    <div className="flex flex-col gap-4">
      <KpiRow kpis={d.kpis} />

      <FilterNav label="Segments de clients" filters={d.filters} current={d.segment} link={(code) => href(PATH, { q: d.search, segment: code === "tous" ? null : code })} />

      <SearchForm
        action={PATH}
        id="partner-customers-q"
        label="Rechercher un client"
        placeholder="Rechercher un client (nom, e-mail, ville…)"
        search={d.search}
        hidden={{ segment: base.segment ?? undefined }}
      />

      <section className="rounded-lg border border-line bg-white p-4 shadow-card" aria-labelledby="partner-customers">
        <h2 id="partner-customers" className="sr-only">Clients</h2>
        {d.customers.length ? (
          <DataTable
            caption="Clients finaux de la boutique"
            head={[
              { label: "Client" }, { label: "Contact" }, { label: "Ville / pays" }, { label: "Commandes", align: "right" }, { label: "CA déclaré", align: "right" },
              { label: "Dernière commande" }, { label: "Statut" }, { label: "Fiche", srOnly: true },
            ]}
          >
            {d.customers.map((c) => (
              <tr key={c.id} className={rowClass(s?.id === c.id)} aria-current={s?.id === c.id ? "true" : undefined}>
                <td className="md:px-2.5 md:py-2.5">
                  <span className="flex items-center gap-2.5">
                    <Initials text={c.initials} />
                    <span className="font-semibold text-fg">{c.name}</span>
                  </span>
                </td>
                <td className="col-span-2 break-all text-fg-secondary md:px-2.5 md:py-2.5 md:break-normal md:text-fg">{c.email}</td>
                <td className="text-fg-secondary md:px-2.5 md:py-2.5 md:text-fg">{c.location}</td>
                <td className="text-fg-secondary md:px-2.5 md:py-2.5 md:text-right md:text-fg">{c.orders_label}</td>
                <td className="font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-2.5 md:text-right md:font-normal">{c.sales}</td>
                <td className="whitespace-nowrap text-fg-secondary md:px-2.5 md:py-2.5 md:text-fg">{c.last_order}</td>
                <td className="md:px-2.5 md:py-2.5"><Badge badge={c.status} /></td>
                <td className="col-span-2 md:px-2.5 md:py-2">
                  <Link href={href(PATH, { ...base, client: c.id })} scroll={false} className={iconButton} aria-label={`Fiche client : ${c.name}`}>
                    <PIcon name="eye" size={16} />
                  </Link>
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty>Aucun client ne correspond à ces critères. Les clients apparaissent dès votre première commande en dropshipping.</Empty>
        )}
      </section>

      {s && (
        <div className="grid gap-4 xl:grid-cols-3">
          <Panel id="partner-customer-card" icon="user" title={`Fiche client : ${s.name}`}>
            <div className="flex flex-wrap items-start gap-3">
              <Initials text={s.initials} size="size-11" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-xs leading-4 text-fg-secondary">
                <span className="font-sans text-[15px] leading-5 font-semibold text-fg">{s.name}</span>
                <span className="break-all">{s.email}</span>
                {s.phone && <span>{s.phone}</span>}
                <span>{s.location}</span>
              </div>
              {s.loyal && <Badge badge={{ label: "Client fidèle", tone: "premium" }} className="ms-auto" />}
            </div>
          </Panel>

          <Panel id="partner-customer-orders" icon="cart" title={<>Historique des commandes <span className="text-xs leading-4 font-normal text-fg-muted">({s.order_count})</span></>}>
            <ul className="flex flex-col">
              {s.orders.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-2 border-b border-line py-2 text-[13px] leading-[18px]">
                  <Link className="inline-flex min-h-11 items-center font-semibold text-fg hover:underline md:min-h-0" href={`/partenaire/commandes?commande=${o.id}`}>{o.number}</Link>
                  <span className="text-fg-secondary">{o.date}</span>
                  <Badge badge={o.status} className="ms-auto" />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel id="partner-customer-stats" icon="chart" title="Statistiques du client">
            <IconLines lines={s.stats} />
          </Panel>
        </div>
      )}

      <Notice tone="warning">
        Données clients exclusivement liées à votre boutique (aucune visibilité entre boutiques). Elles proviennent des adresses de
        livraison de vos commandes en dropshipping.
      </Notice>
    </div>
  );
}
