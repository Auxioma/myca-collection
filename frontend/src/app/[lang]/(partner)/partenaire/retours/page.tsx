import type { Metadata } from "next";
import { lhref } from "@/lib/i18n/server";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getPartnerReturns } from "@/lib/rma";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PartnerReturnDetail } from "@/components/rma/rma-detail";
import { RmaIcon } from "@/components/rma/rma-icon";
import { CreatedNotice, UpdatedNotice } from "@/components/rma/rma-pages";
import { btnDark, btnPrimary, btnSecondary, card, field, fieldLabel, Notice, RmaKpis, RmaSkeleton, RmaTable } from "@/components/rma/rma-ui";

export const metadata: Metadata = { title: "Retours & SAV", robots: { index: false } };

type Props = PageProps<"/[lang]/partenaire/retours">;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function href(params: Record<string, string | number | null | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== null && v !== undefined && v !== "") qs.set(k, String(v));
  const s = qs.toString();
  return s ? `/partenaire/retours?${s}` : "/partenaire/retours";
}

/** M23 — Retours & SAV de la boutique (Myca_Rma::partner/returns.phtml). Filtres et recherche calculés par Magento. */
async function Returns({ searchParams }: Props) {
  const formAction = await lhref("/partenaire/retours");
  const sp = await searchParams;
  const page = await getPartnerReturns({
    filtre: one(sp.filtre) || undefined,
    periode: one(sp.periode) || undefined,
    q: one(sp.q) || undefined,
    demande: Number(one(sp.demande)) || null,
  });
  const base = { q: page.query || null, periode: page.period === "tout" ? null : page.period };
  const filter = page.filter === "toutes" ? null : page.filter;

  return (
    <div className="flex flex-col gap-4">
      {one(sp.nouvelle) && page.selected && <CreatedNotice incrementId={page.selected.increment_id} partner />}
      {one(sp.maj) && page.selected && <UpdatedNotice incrementId={page.selected.increment_id} partner />}
      <RmaKpis kpis={page.kpis} />

      <nav aria-label="Filtrer les demandes">
        <ul className="flex flex-wrap gap-2">
          {page.filters.map((f) => {
            const current = f.code === page.filter;
            return (
              <li key={f.code}>
                <Link
                  href={href({ ...base, filtre: f.code === "toutes" ? null : f.code })}
                  aria-current={current ? "page" : undefined}
                  className={current ? btnPrimary : `${btnSecondary} whitespace-nowrap`}
                >
                  <RmaIcon name={f.icon} size={16} />
                  {f.label} ({f.count})
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <form method="get" action={formAction} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_auto_auto] md:items-end">
        {filter && <input type="hidden" name="filtre" value={filter} />}
        <div>
          <label htmlFor="myca-rma-q" className="sr-only">Rechercher une demande</label>
          <input id="myca-rma-q" type="search" name="q" defaultValue={page.query} className={field} placeholder="Rechercher (n° demande, commande, article…)" />
        </div>
        <div>
          <label htmlFor="myca-rma-period" className={fieldLabel}>Période</label>
          <select id="myca-rma-period" name="periode" defaultValue={page.period} className={field}>
            {page.periods.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
        <button type="submit" className={btnDark}>
          <RmaIcon name="search" size={16} />
          Rechercher
        </button>
        <Link href="/partenaire/retours" className={`${btnSecondary} whitespace-nowrap`}>
          <RmaIcon name="refresh" size={16} />
          Réinitialiser
        </Link>
      </form>

      <section className={`${card} p-4 shadow-card`} aria-labelledby="myca-partner-rmas">
        <h2 id="myca-partner-rmas" className="sr-only">Demandes</h2>
        {page.rows.length ? (
          <RmaTable
            rows={page.rows}
            variant="partner"
            selectedId={page.selected?.id}
            hrefFor={(r) => href({ ...base, filtre: filter, demande: r.id })}
          />
        ) : page.total_count ? (
          <p className="text-[13px] leading-[18px] text-fg-secondary">Aucune demande ne correspond à ces critères.</p>
        ) : (
          <p className="text-[13px] leading-[18px] text-fg-secondary">
            Aucune demande de retour ou de SAV. Pour en ouvrir une, choisissez la commande concernée dans « Mes commandes ».{" "}
            <Link href="/partenaire/commandes" className="font-semibold text-fg underline">Mes commandes</Link>
          </p>
        )}
      </section>

      {page.selected && <PartnerReturnDetail rma={page.selected} />}

      <Notice icon="alert">
        Dropshipping : retour logistique via MYCA ; le remboursement du consommateur est effectué par la boutique vendeuse ; MYCA émet un avoir éventuel au partenaire. Achat en boutique physique : retour auprès de la boutique, sans remboursement automatique MYCA.
      </Notice>
    </div>
  );
}

export default function PartnerReturnsPage(props: Props) {
  return (
    <>
      <PartnerBanner
        kicker="RETOURS & SAV"
        title="Retours & service après-vente"
        subtitle="Gérez vos demandes de retour, d’échange, de remboursement et de support SAV en toute simplicité."
      />
      <Suspense fallback={<RmaSkeleton />}>
        <Returns {...props} />
      </Suspense>
    </>
  );
}
