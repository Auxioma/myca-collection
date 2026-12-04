import Link from "@/components/i18n/link";
import { getDashboard } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { Badge, btnPrimary, DataTable, Empty, IconLines, KpiRow, Notice, Panel, rowClass, Thumb } from "./ui";

const SHORTCUTS = [
  ["book", "Catalogue MYCA", "Collections et tarifs partenaires", "/collections"],
  ["box", "Suivi des livraisons", "Vos expéditions en temps réel", "/partenaire/livraisons"],
  ["headset", "Support partenaire", "Notre équipe B2B vous répond", "/contact"],
] as const;

const STEPS = [
  ["store", "Vous vendez et encaissez votre client", "1", "done"],
  ["cart", "Vous commandez sur MYCA au tarif partenaire", "2", "done"],
  ["box", "MYCA prépare et expédie au client final", "3", "current"],
  ["home", "Le client reçoit sa commande", "délai à valider", "next"],
] as const;

const ADVANTAGES = [
  ["truck", "Expédition rapide", "délai à valider"],
  ["headset", "Support partenaire", "dédié et réactif"],
  ["coins", "Tarifs", "professionnels"],
  ["settings", "Gestion", "des commandes simplifiée"],
] as const;

const RANK = ["bg-gold-400", "bg-gray-300", "bg-[#e8a86b]"];

/** Contenu du tableau de bord (M16) : données de mycaPartnerDashboard. */
export async function DashboardView() {
  const d = await getDashboard();
  return (
    <div className="flex flex-col gap-4">
      <KpiRow kpis={d.kpis} />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <Link href="/partenaire/commander" className="flex h-full items-center gap-2.5 rounded-lg border border-brand-red bg-brand-red px-5 py-6 text-white shadow-card hover:brightness-95">
            <PIcon name="cart" className="shrink-0" />
            <span className="flex flex-1 flex-col">
              <span className="text-[13px] leading-[18px] font-semibold">Passer une commande client</span>
              <span className="text-xs leading-4 text-white/85">Dropshipping ou achat de stock, au tarif partenaire.</span>
            </span>
            <PIcon name="chevron-right" size={16} className="shrink-0" />
          </Link>
        </li>
        {SHORTCUTS.map(([icon, title, text, url]) => (
          <li key={title}>
            <Link href={url} className="flex h-full items-center gap-2.5 rounded-lg border border-line bg-white px-5 py-6 shadow-card hover:border-line-strong">
              <PIcon name={icon} className="shrink-0 text-accent-text" />
              <span className="flex flex-1 flex-col">
                <span className="text-[13px] leading-[18px] font-semibold text-fg">{title}</span>
                <span className="text-xs leading-4 text-fg-muted">{text}</span>
              </span>
              <PIcon name="chevron-right" size={16} className="shrink-0 text-fg-secondary" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,708fr)_minmax(0,560fr)]">
        <Panel
          id="partner-last-orders"
          icon="file"
          title="Mes dernières commandes"
          aside={
            <Link href="/partenaire/commandes" className="ms-auto inline-flex min-h-11 items-center gap-1 text-xs leading-4 font-semibold text-accent-text hover:underline md:min-h-0">
              Voir toutes mes commandes<PIcon name="arrow-right" size={14} />
            </Link>
          }
        >
          {d.last_orders.length ? (
            <DataTable
              caption="Mes dernières commandes"
              head={[{ label: "N° commande" }, { label: "Client (destinataire)" }, { label: "Article(s)" }, { label: "Montant HT", align: "right" }, { label: "Statut" }, { label: "Détail", srOnly: true }]}
            >
              {d.last_orders.map((o) => (
                <tr key={o.id} className={rowClass()}>
                  <td className="font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-3.5">{o.number}</td>
                  <td className="text-fg-secondary md:px-2.5 md:py-3.5 md:text-fg">{o.recipient}</td>
                  <td className="col-span-2 md:px-2.5 md:py-2">
                    {o.first_item_name && (
                      <span className="flex items-center gap-1.5">
                        <Thumb src={o.first_item_image} size={28} className="size-7" />
                        <span className="line-clamp-1 md:max-w-[110px]">{o.first_item_name}</span>
                      </span>
                    )}
                  </td>
                  <td className="font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-3.5 md:text-right md:font-normal">{o.amount_excl_tax}</td>
                  <td className="md:px-2.5 md:py-3"><Badge badge={o.status} /></td>
                  <td className="col-span-2 md:px-2.5 md:py-3">
                    <Link href={`/partenaire/commandes?commande=${o.id}`} className="inline-flex min-h-11 items-center gap-1 text-accent-text md:min-h-0 md:text-fg-secondary" aria-label={`Détail de la commande ${o.number}`}>
                      <span className="text-xs leading-4 font-semibold md:sr-only">Voir le détail</span>
                      <PIcon name="chevron-right" size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </DataTable>
          ) : (
            <Empty>Aucune commande pour le moment.</Empty>
          )}
        </Panel>

        <Panel id="partner-steps" icon="target" title="Fonctionnement en 4 étapes">
          <ol className="flex items-start">
            {STEPS.map(([icon, label, caption, state], i) => (
              <li key={label} className="contents">
                {i > 0 && (
                  <span className="w-3 shrink-0 pt-3.5 sm:w-6" aria-hidden="true">
                    <span className={`block h-[3px] rounded-[2px] ${state === "next" ? "bg-gray-300" : "bg-green-600"}`} />
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
                  <span className={`flex size-8 items-center justify-center rounded-pill ${state === "done" ? "bg-green-600 text-white" : state === "current" ? "bg-accent text-on-accent" : "border border-line-strong bg-surface-subtle text-fg-secondary"}`}>
                    <PIcon name={icon} size={16} />
                  </span>
                  <span className="text-[11px] leading-[14px] font-semibold text-fg sm:text-xs sm:leading-4">{label}</span>
                  <span className="text-xs leading-4 text-fg-muted">{caption}</span>
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <Panel id="partner-performance" icon="chart" title={<>Mes performances <span className="text-xs leading-4 font-normal text-fg-muted">(30 derniers jours)</span></>}>
          <IconLines lines={d.performance} />
        </Panel>

        <Panel id="partner-top" icon="trophy" title="Top produits commandés">
          {d.top_products.length ? (
            <ol className="flex flex-col">
              {d.top_products.map((p, i) => (
                <li key={p.rank} className={`flex items-center gap-2.5 px-1 py-2 ${i < d.top_products.length - 1 ? "border-b border-line" : ""}`}>
                  <span className={`flex size-[22px] shrink-0 items-center justify-center rounded-pill text-xs leading-4 font-semibold text-navy-950 ${RANK[i] ?? "bg-gray-300"}`}>{p.rank}</span>
                  <Thumb src={p.image_url} size={32} className="size-8" />
                  <span className="min-w-0 flex-1 text-[13px] leading-[18px] font-semibold text-fg">{p.name}</span>
                  <span className="text-[13px] leading-[18px] whitespace-nowrap text-fg">{p.orders_label}</span>
                </li>
              ))}
            </ol>
          ) : (
            <Empty>Aucune commande pour le moment.</Empty>
          )}
        </Panel>

        <div className="flex items-center gap-3 overflow-hidden rounded-lg bg-surface-subtle p-4 lg:col-span-2 2xl:col-span-1">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="font-display text-xl leading-7 font-semibold text-navy-900 md:text-2xl md:leading-[30px]">Nouvelles collections MYCA</p>
            <Link href="/collections" className={`${btnPrimary} w-full`}>
              <PIcon name="arrow-right" size={16} />Voir le catalogue
            </Link>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/b2b-nouvelles-collections.webp" alt="" width={150} height={130} loading="lazy" className="hidden h-[130px] w-[150px] shrink-0 rounded-md object-contain sm:block" />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,708fr)_minmax(0,560fr)]">
        <Panel id="partner-models" icon="layers" title="Nos 2 modèles B2B, selon votre stratégie">
          <ul className="grid gap-4 md:grid-cols-2">
            <li className="flex items-center gap-2.5 rounded-lg bg-navy-900 p-4 text-white">
              <PIcon name="truck" className="shrink-0" />
              <span className="flex flex-1 flex-col">
                <span className="text-[13px] leading-[18px] font-semibold">Dropshipping</span>
                <span className="text-xs leading-4 text-white/80">Vous vendez et encaissez vos clients ; MYCA prépare et expédie au client final.</span>
              </span>
              <Badge badge={{ label: "Modèle flexible", tone: "premium" }} />
            </li>
            <li className="flex items-center gap-2.5 rounded-lg border border-line p-4">
              <PIcon name="box" className="shrink-0 text-accent-text" />
              <span className="flex flex-1 flex-col">
                <span className="text-[13px] leading-[18px] font-semibold text-fg">Achat de stock</span>
                <span className="text-xs leading-4 text-fg-muted">Vous achetez au tarif professionnel et gérez votre propre stock.</span>
              </span>
              <Badge badge={{ label: "Tarifs pro", tone: "premium" }} />
            </li>
          </ul>
        </Panel>

        <Panel id="partner-advantages" icon="award" title="Les avantages MYCA B2B">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ADVANTAGES.map(([icon, title, text]) => (
              <li key={title} className="flex flex-col items-center gap-1.5 rounded-lg border border-line px-2.5 py-4 text-center">
                <PIcon name={icon} size={26} className="text-accent-text" />
                <span className="text-[13px] leading-[18px] font-semibold text-fg">{title}</span>
                <span className="text-xs leading-4 text-fg-muted">{text}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Notice>
        Marge estimée = prix de vente déclaré par la boutique − prix MYCA − frais ; ce n’est pas la marge MYCA. En dropshipping, la
        boutique reste le vendeur auprès de son client ; prix public seulement conseillé.
      </Notice>
    </div>
  );
}

